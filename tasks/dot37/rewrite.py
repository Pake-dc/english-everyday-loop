"""Rebuild explanation drafts from the immutable baseline and matched source excerpts.

Only --apply writes grammar.json. Every batch is checkpointed for review.
No answer indices, options, question text, IDs or other data fields are edited.
"""
import argparse
import collections
import copy
import hashlib
import json
import re
import unicodedata
from pathlib import Path

HERE = Path(__file__).resolve().parent
APP = HERE.parent.parent
BASE = json.loads((HERE / 'baseline.json').read_text())
SOURCES = json.loads((HERE / 'source-matches.json').read_text())
OLD_QC = {x['id']: x for x in json.loads((HERE.parent / 'dot35/qc.json').read_text())['source_items_to_review']}

def norm(s):
    return re.sub('[^a-z0-9]', '', unicodedata.normalize('NFKD', s).lower())

def flat(s):
    s = re.sub(r'\\([_*#!>=[\].()~+\-])', r'\1', s)
    s = re.sub(r'<!--.*?-->', '', s)
    return re.sub(r'\s+', ' ', s).strip(' -*')

def quote(s):
    return '“' + s + '”'

def sentence(s):
    return s.rstrip(' ;:.') + '.'

def letters(s, opts):
    # Resolve references against the source ordering, not the shuffled UI ordering.
    saved=[]
    def protect(m):
        saved.append(m[0]);return f'⟪KEEP{len(saved)-1}⟫'
    s=re.sub(r'(?:\d+\s*(?:độ\s+|°)|[Vv]itamin\s+)C\b',protect,s)
    # The existing English quotations and literal combined-choice labels are content.
    s=re.sub(r'“[^”]*”|"[^"\n]*"',protect,s)
    s=re.sub(r'\b(?:prefer|preference for|compare|neither|either)\s+A\s+(?:to|over|with|nor|or)\s+B\b',lambda m:m[0].replace(' A ',' X ').replace(' B',' Y'),s)
    s=re.sub(r'\bthích A hơn B\b','thích đối tượng thứ nhất hơn đối tượng thứ hai',s)
    for index,option in enumerate(opts):
        s=re.sub(r'\b'+chr(65+index)+r'\s*(?=\('+re.escape(option)+r'\b)',lambda m:quote(option)+' ',s,flags=0)
    s=re.sub(r'(?:\b[A-D])(?:\s*[,/&]\s*|\s+(?:và|hay|hoặc)\s+)[A-D](?:(?:\s*[,/&]\s*|\s+(?:và|hay|hoặc)\s+)[A-D])*\b',lambda m:re.sub(r'\b[A-D]\b',lambda k:quote(opts[ord(k[0])-65]),m[0]),s)
    def group(m):
        return m[1] + re.sub(r'\b[A-D]\b', lambda k: quote(opts[ord(k[0])-65]), m[2])
    s = re.sub(r'((?:[Đđ][áa]p [áa]n|[Pp]hương án|[Ll]ựa chọn|[Ll]oại|[Cc]họn|[Kk]ey|[Cc]âu)\s*:?\s*)([A-D](?:(?:\s*[,/]\s*|\s+(?:và|hay|hoặc)\s+)[A-D])*)\b', group, s)
    s = re.sub(r'(?<![\w/])([A-D])[.:]\s*', lambda m: quote(opts[ord(m[1])-65]) + ': ', s)
    # Remaining grouped references, e.g. "A, B sai".
    s = re.sub(r'\b[A-D](?:\s*[,/]\s*[A-D])+\b', lambda m: re.sub(r'\b[A-D]\b', lambda k: quote(opts[ord(k[0])-65]), m[0]), s)
    s = re.sub(r'\b([A-D])\b(?=\s+(?:sai|đúng|giữ|đều|không|dùng|loại|thiếu|thừa|chưa|nói|diễn|mang|phù hợp|là|chỉ|có|vẫn|nên|vì|đã|bị|được|sử|thỏa|đáp ứng|ở dạng|chính xác|đảo|cũng|sau vì|với hàm ý))', lambda m: quote(opts[ord(m[1])-65]), s)
    s=re.sub(r'((?:tương tự|thay vì|như|dùng|chỉ có|chỉ|có thể là|loại được|loại luôn)\s+)([A-D])\b',lambda m:m[1]+quote(opts[ord(m[2])-65]),s)
    s=re.sub(r'\b([A-D])\s*(?=\((?:danh từ|tính từ|trạng từ|động từ|có thể|từ không|dạng |bị |nghĩa ))',lambda m:quote(opts[ord(m[1])-65])+' ',s)
    s=re.sub(r'\(([A-D])\)',lambda m:'('+quote(opts[ord(m[1])-65])+')',s)
    for i,v in enumerate(saved):s=s.replace(f'⟪KEEP{i}⟫',v)
    return s

def clean_source(s):
    s = re.split(r'(?:Câu|Question)\s+\d+\s*:', s)[0]
    s = re.split(r'Dưới đây là|Trên đây là|Đây là toàn bộ|Bảng đáp án', s)[0]
    s = flat(s)
    # Translation is retained once, at the end, from the current app baseline.
    s = re.sub(r'(?:[Tt]ạm dịch|[Dd]ịch(?: nghĩa)?)\s*:[\s\S]*?(?=(?:Xét các đáp án|[Gg]iải thích\s*:|[Cc]ăn cứ|[Tt]a có|[Cc]ấu trúc\s*:|=>|→|\b[A-D][.:]\s)|$)', '', s)
    return flat(s)

def source_notes(src):
    raw = clean_source(src['full_explanation'])
    # The documents sometimes explain two alternatives together ("B & D.").
    # Treat such a label as one span, preserving its reasoning for both options.
    marks=list(re.finditer(r'(?<![\w/])([A-D](?:\s*(?:&|,|/|và)\s*[A-D])*)[.:]\s*',raw))
    distinct={c for m in marks for c in re.findall(r'\b[A-D]\b',m[1])}
    if len(distinct)<2:
        return raw, {}, raw
    notes={}
    shared=[raw[:marks[0].start()]]
    for j,m in enumerate(marks):
        text=raw[m.end():marks[j+1].start() if j+1<len(marks) else len(raw)]
        # Keep the entire option explanation, including arrows and real examples.
        # Standalone rules after a list belong to the general explanation.
        boundary=re.search(r'(?:(?:=>|→)\s*)?(?:[Cc]ấu trúc:|[Tt]a có:|[Cc]ăn cứ|[Tt]heo quy tắc|Cụm từ:)',text) if j==len(marks)-1 else None
        if boundary and boundary.start()>6:
            shared.append(text[boundary.start():]);text=text[:boundary.start()]
        if len(text.strip())>4:
            for letter in re.findall(r'\b[A-D]\b',m[1]):notes[letter]=flat(text)
    result=flat(' '.join(shared))
    result=re.sub(r'(?:HD:\s*)?Xét các đáp án:\s*','',result)
    result=re.sub(r'^\s*(?:Key|Đáp án)\s*[:.]?\s*$','',result)
    return raw,notes,result.strip(' .;:-=>')

IRREGULAR = {}
for row in '''be was been
go went gone
do did done
have had had
see saw seen
eat ate eaten
write wrote written
take took taken
give gave given
make made made
say said said
tell told told
buy bought bought
bring brought brought
think thought thought
teach taught taught
catch caught caught
leave left left
feel felt felt
keep kept kept
sleep slept slept
meet met met
read read read
put put put
cut cut cut
hit hit hit
run ran run
come came come
become became become
begin began begun
drink drank drunk
sing sang sung
swim swam swum
ring rang rung
know knew known
grow grew grown
throw threw thrown
fly flew flown
draw drew drawn
break broke broken
choose chose chosen
speak spoke spoken
forget forgot forgotten
get got got
find found found
lose lost lost
win won won
pay paid paid
spend spent spent
send sent sent
build built built
understand understood understood
hear heard heard
hold held held
sell sold sold
sit sat sat
stand stood stood
lie lay lain
rise rose risen
fall fell fallen
drive drove driven
ride rode ridden
wear wore worn
steal stole stolen
shake shook shaken
hide hid hidden
hurt hurt hurt
cost cost cost
let let let
set set set
shut shut shut
quit quit quit
feed fed fed
lead led led
lay laid laid
fight fought fought
seek sought sought'''.splitlines():
    a,b,c=row.split(); IRREGULAR[a]=(b,c)

def canonical(s):
    return flat(s).lower().replace('’', "'")

def split_forms(s):
    return [x.strip() for x in re.split(r'\s*(?:/|,|–|\s-\s)\s*',canonical(s))]

def tense(s):
    z=canonical(s).replace("won't",'will not').replace("can't",'can not')
    z=re.sub(r"n't\b",' not',z)
    z=re.sub(r'[,/–]',' ',z)
    if re.search(r'\b(?:am|is|are)\b.*going to',z):return 'dự định hoặc dự đoán có căn cứ với be going to'
    if re.search(r'\bwill\b.*have been\s+\w+ing\b',z):return 'tương lai hoàn thành tiếp diễn, nhấn mạnh quá trình kéo dài đến một mốc tương lai'
    if re.search(r'\bwill\b.*have\s+(?:\w+ly\s+)?(?:been|\w+ed|'+ '|'.join(sorted(set(v[1] for v in IRREGULAR.values())))+r')\b',z):return 'tương lai hoàn thành, nhìn lại kết quả trước một mốc tương lai'
    if re.search(r'\bwill\b.*be\s+\w+ing\b',z):return 'tương lai tiếp diễn, nhấn mạnh hành động đang diễn ra ở một thời điểm tương lai'
    if re.search(r'\bwill\b',z):return 'tương lai đơn, diễn tả dự đoán, lời hứa hoặc quyết định'
    if re.search(r'\bhad\b.*been\s+\w+ing\b',z):return 'quá khứ hoàn thành tiếp diễn, nhấn mạnh quá trình trước một mốc quá khứ'
    if re.search(r'\b(?:have|has)\b.*been\s+\w+ing\b',z):return 'hiện tại hoàn thành tiếp diễn, nhấn mạnh quá trình kéo dài đến hiện tại'
    participles=set(v[1] for v in IRREGULAR.values())
    if re.match(r'^(?:had|have|has)\b',z) and (z.split()[-1] in participles or z.split()[-1].endswith('ed')):
        if z.startswith('had'):return 'quá khứ hoàn thành, diễn tả việc xảy ra trước một mốc quá khứ'
        return 'hiện tại hoàn thành, liên hệ sự việc quá khứ với hiện tại'
    if re.search(r'\b(?:was|were)\b.*\w+ing\b',z):return 'quá khứ tiếp diễn, nhấn mạnh hành động đang diễn ra ở một mốc quá khứ'
    if re.search(r'\b(?:am|is|are)\b.*\w+ing\b',z):return 'hiện tại tiếp diễn, diễn tả hành động đang diễn ra hoặc một kế hoạch đã sắp xếp'
    first=z.split()[0] if z.split() else ''
    if first in {'did','was','were','had'} or first in {v[0] for k,v in IRREGULAR.items() if v[0]!=k} or first.endswith('ed'):
        return 'quá khứ đơn, đặt sự việc trong quá khứ'
    if first in {'do','does','am','is','are'} or (len(z.split())<=3 and not re.search(r'\b(?:to|can|could|may|might|must|should|would|shall)\b',z) and not first.endswith('ing')):
        return 'hiện tại đơn, thường diễn tả thói quen hoặc trạng thái hiện tại'
    return None

LINKS = {
    'similarly':'tương tự, nêu điểm giống nhau', 'indeed':'quả thực, nhấn mạnh hoặc củng cố ý trước',
    'in short':'nói ngắn gọn, tóm lược ý trước',
    'however':'tuy nhiên, nêu sự tương phản', 'nevertheless':'tuy vậy, nêu kết quả trái với điều được chờ đợi',
    'nonetheless':'tuy vậy, nêu sự nhượng bộ', 'moreover':'hơn nữa, bổ sung ý cùng chiều',
    'furthermore':'hơn nữa, bổ sung ý cùng chiều', 'besides':'ngoài ra, bổ sung một lý do hoặc ý khác',
    'in addition':'thêm vào đó, bổ sung thông tin', 'therefore':'vì vậy, chỉ kết quả hoặc suy luận',
    'consequently':'do đó, nêu hệ quả', 'thus':'do đó, nêu kết quả', 'as a result':'kết quả là, nêu hệ quả',
    'for example':'ví dụ, giới thiệu trường hợp minh họa', 'for instance':'chẳng hạn, giới thiệu ví dụ',
    'in conclusion':'kết luận lại, tổng kết các ý đã trình bày', 'to sum up':'tóm lại, tổng kết nội dung',
    'to be honest':'thật lòng mà nói, mở đầu nhận xét thẳng thắn', 'in fact':'thực ra, bổ sung hoặc đính chính sự thật',
    'on the other hand':'mặt khác, đối chiếu một khía cạnh khác', 'otherwise':'nếu không thì, nêu kết quả khi điều kiện không được đáp ứng',
    'meanwhile':'trong khi đó, diễn tả sự việc đồng thời', 'instead':'thay vào đó, nêu sự thay thế',
    'although':'mặc dù, theo sau là mệnh đề nhượng bộ', 'though':'mặc dù, theo sau là mệnh đề nhượng bộ',
    'even though':'mặc dù, nhấn mạnh nhượng bộ', 'despite':'mặc dù, theo sau là danh từ hoặc V-ing',
    'in spite of':'mặc dù, theo sau là danh từ hoặc V-ing', 'because':'bởi vì, theo sau là mệnh đề nguyên nhân',
    'because of':'bởi vì, theo sau là danh từ hoặc V-ing', 'due to':'do, theo sau là cụm danh từ hoặc V-ing',
    'since':'từ khi hoặc bởi vì, tùy ngữ cảnh', 'as':'khi, vì hoặc như, tùy cấu trúc',
    'unless':'trừ khi, tương đương if ... not trong điều kiện phù hợp', 'if':'nếu, mở đầu điều kiện',
    'even if':'ngay cả nếu, nêu giả định nhượng bộ', 'when':'khi, chỉ thời điểm', 'while':'trong khi, chỉ đồng thời hoặc tương phản',
    'until':'cho đến khi, chỉ điểm kết thúc', 'before':'trước khi', 'after':'sau khi',
    'as soon as':'ngay khi', 'so that':'để, mở đầu mệnh đề mục đích', 'in order to':'để, theo sau là động từ nguyên mẫu',
    'so as to':'để, theo sau là động từ nguyên mẫu', 'and':'và, nối hai thành phần cùng chiều',
    'but':'nhưng, nối hai ý tương phản', 'or':'hoặc, nêu lựa chọn', 'nor':'cũng không, nối ý phủ định',
    'so':'vì thế, nêu hệ quả', 'yet':'tuy vậy, nêu sự tương phản',
}
QUANT = {
    'too many':'quá nhiều, đi với danh từ đếm được số nhiều', 'too much':'quá nhiều, đi với danh từ không đếm được',
    'enough':'đủ; đứng trước danh từ nhưng đứng sau tính từ/trạng từ',
    'a great deal of':'rất nhiều, dùng với danh từ không đếm được',
    'a large amount of':'một lượng lớn, dùng với danh từ không đếm được',
    'a number of':'nhiều; đi với danh từ đếm được số nhiều và động từ số nhiều',
    'the number of':'số lượng; trung tâm chủ ngữ là number nên động từ chia số ít',
    'almost':'gần như; là trạng từ, thường cần all/every hoặc một thành phần được bổ nghĩa',
    'no':'không có, đứng trước danh từ', 'not':'từ phủ định, không tự đóng vai trò từ hạn định như no',
    'more':'nhiều hơn, diễn đạt sự so sánh hoặc lượng bổ sung',
    'many a':'nhiều nhưng cấu trúc dùng danh từ và động từ số ít',
    'all of':'toàn bộ trong một tập xác định, thường cần the/these/my... hoặc đại từ sau of',
    'any of':'bất kỳ phần tử nào trong một tập đã xác định',
    'many':'đi với danh từ đếm được số nhiều', 'much':'đi với danh từ không đếm được',
    'a few':'một vài, đủ theo ý người nói; đi với danh từ đếm được số nhiều',
    'few':'rất ít, gần như không có; đi với danh từ đếm được số nhiều',
    'a little':'một chút, vẫn có; đi với danh từ không đếm được',
    'little':'rất ít, gần như không có; đi với danh từ không đếm được',
    'some':'một số hoặc một ít; thường dùng trong khẳng định, lời mời và lời đề nghị',
    'any':'bất kỳ hoặc chút nào; thường dùng trong câu hỏi, phủ định hoặc nghĩa lựa chọn tự do',
    'each':'mỗi cá thể; khi đứng trước danh từ trực tiếp cần danh từ số ít',
    'every':'mọi, mỗi; đứng trước danh từ đếm được số ít',
    'all':'toàn bộ; dùng với danh từ số nhiều hoặc không đếm được',
    'both':'cả hai; dùng cho hai đối tượng', 'either':'một trong hai', 'neither':'không bên nào trong hai',
    'another':'một cái/người khác hoặc thêm một; thường đi với danh từ đếm được số ít',
    'other':'khác; thường đứng trước danh từ số nhiều hoặc không đếm được',
    'others':'những cái/người khác; là đại từ, không đi trực tiếp trước một danh từ',
    'the other':'cái/người còn lại trong tập đã xác định', 'the others':'những cái/người còn lại; dùng như đại từ',
    'a lot of':'nhiều; dùng được với danh từ đếm được số nhiều và không đếm được',
    'lots of':'nhiều; dùng được với danh từ đếm được số nhiều và không đếm được',
    'most':'phần lớn; đứng trước danh từ nói chung', 'most of':'phần lớn trong một tập đã xác định',
}
REL = {'who':'đại từ quan hệ chỉ người, có thể làm chủ ngữ hoặc tân ngữ',
       'whom':'đại từ quan hệ chỉ người ở vị trí tân ngữ',
       'whose':'từ quan hệ chỉ sở hữu, thường đứng trước danh từ',
       'which':'đại từ quan hệ thường chỉ vật hoặc cả mệnh đề trước',
       'that':'đại từ quan hệ trong mệnh đề xác định; không dùng sau dấu phẩy để mở mệnh đề không xác định',
       'where':'trạng từ quan hệ chỉ nơi chốn, tương đương giới từ chỉ nơi chốn + which trong ngữ cảnh thích hợp',
       'when':'trạng từ quan hệ chỉ thời gian', 'why':'trạng từ quan hệ chỉ lý do, thường theo sau reason',
       'what':'từ mở mệnh đề danh từ, thường mang nghĩa the thing(s) that; không đi sau một danh từ tiền ngữ theo cách của which'}
ART = {'a':'mạo từ bất định trước danh từ đếm được số ít có âm đầu là phụ âm',
       'an':'mạo từ bất định trước danh từ đếm được số ít có âm đầu là nguyên âm',
       'the':'mạo từ xác định, dùng khi đối tượng đã được xác định trong ngữ cảnh',
       'ø':'không dùng mạo từ', 'x':'không dùng mạo từ', 'no article':'không dùng mạo từ'}

LEX = collections.defaultdict(list)
vocab=json.loads((APP/'public/data/vocab_learn.json').read_text())
for v in vocab['words']+vocab['phrases']:
    LEX[canonical(v['w'])].append((v['pos'],v['vi']))
EXTRA_LEX={
 'break in':'đột nhập hoặc ngắt lời', 'break up':'chia tay hoặc tan rã',
 'bring in':'đưa vào hoặc mang lại', 'bring out':'xuất bản hoặc làm nổi bật',
 'call out':'gọi to hoặc triệu đến', 'come by':'ghé qua hoặc kiếm được',
 'come up':'xuất hiện hoặc được đề cập', 'figure in':'có mặt trong hoặc được tính vào',
 'figure on':'trông chờ hoặc dự tính', 'look after':'chăm sóc', 'look into':'điều tra, xem xét',
 'make off':'bỏ chạy', 'make out':'nhận ra, hiểu ra hoặc viết ra giấy tờ',
 'pass by':'đi ngang qua', 'pass over':'bỏ qua hoặc không xét đến', 'run over':'cán qua hoặc xem lướt',
 'get at':'tiếp cận, ám chỉ hoặc chỉ trích, tùy ngữ cảnh',
 'turn in':'nộp lại hoặc đi ngủ', 'take out':'mang ra ngoài hoặc đưa ai đi chơi',
 'break off':'ngừng đột ngột hoặc cắt đứt',
 'at hand':'ở gần hoặc sắp xảy ra', 'in hand':'đang được xử lý hoặc trong tay',
 'out of hand':'mất kiểm soát hoặc không cân nhắc thêm',
 'some time':'một khoảng thời gian', 'some times':'một số lần',
 'hardly':'hầu như không', 'lately':'gần đây', 'latest':'mới nhất',
 'fortune':'vận may hoặc tài sản lớn', 'extremity':'đầu mút hoặc mức cực độ',
 'breadth':'bề rộng', 'wonderment':'sự ngạc nhiên', 'modernity':'tính hiện đại',
 'poorness':'sự nghèo nàn hoặc chất lượng kém', 'stability':'sự ổn định',
 'shocker':'điều/người gây sốc', 'demolisher':'người hoặc thiết bị phá dỡ',
 'economical':'tiết kiệm', 'famousness':'tình trạng nổi tiếng',
 'knowledgeableness':'sự hiểu biết',
}
POS={'n':'danh từ','v':'động từ','adj':'tính từ','adv':'trạng từ','phr.v':'cụm động từ','idiom':'thành ngữ','expr':'cụm từ','conj':'liên từ','prep':'giới từ','pron':'đại từ'}

def morphology_reason(opt, correct):
    a,b=canonical(opt),canonical(correct)
    # Spelling mistakes and irregular forms genuinely contrasted in this question.
    bad={'makeing':'making','lieing':'lying','runing':'running','swiming':'swimming','writeing':'writing',
         'stoped':'stopped','studyed':'studied','goed':'went','buyed':'bought','teached':'taught',
         'catched':'caught','eated':'ate','writed':'wrote','taked':'took','choosed':'chose',
         'fastly':'fast','goodly':'well','beautifuly':'beautifully'}
    for wrong,right in bad.items():
        if re.search(r'\b'+wrong+r'\b',a) and re.search(r'\b'+right+r'\b',b):
            return f'sai dạng từ {quote(wrong)}; dạng cần dùng ở đây là {quote(right)}'
    aa=split_forms(a);bb=split_forms(b)
    pairs=list(zip(aa,bb)) if len(aa)==len(bb) else [(a,b)]
    for aa,bb in pairs:
        if aa==bb:continue
        for root,(past,part) in IRREGULAR.items():
            if aa.endswith(' '+past) and bb.endswith(' '+part) and past!=part and re.search(r'\b(?:have|has|had|been|be|is|are|was|were)\b',bb):
                return f'dùng {quote(past)} là dạng quá khứ đơn ở vị trí cần quá khứ phân từ {quote(part)}'
        for w1,w2 in [('do','does'),('does','do'),("don't","doesn't"),("doesn't","don't"),('is','are'),('are','is'),('am','is'),('is','am'),('was','were'),('were','was'),('has','have'),('have','has')]:
            if aa.startswith(w1) and bb.startswith(w2) and aa[len(w1):]==bb[len(w2):]:
                return f'chia trợ động từ/động từ {quote(w1)} không khớp chủ ngữ của câu; ở đây cần {quote(w2)}'
        if aa+'s'==bb or aa+'es'==bb or (aa.endswith('y') and aa[:-1]+'ies'==bb):
            return 'giữ động từ ở dạng nguyên mẫu, trong khi vị trí này cần dạng ngôi thứ ba số ít'
        if bb+'s'==aa or bb+'es'==aa or (bb.endswith('y') and bb[:-1]+'ies'==aa):
            return 'thêm đuôi ngôi thứ ba số ít ở vị trí cần động từ nguyên mẫu'
    if re.search(r'\b(?:do|does|did|don\x27t|doesn\x27t|didn\x27t)\b',a):
        # Only diagnose an inflected main verb when the same auxiliary is kept in the correct answer.
        for aux in ['do','does','did',"don't","doesn't","didn't"]:
            if a.startswith(aux) and b.startswith(aux) and a!=b:
                av=aa.split()[-1] if aa.split() else '';bv=bb.split()[-1] if bb.split() else ''
                if bv in IRREGULAR and av in IRREGULAR[bv] or av in {bv+'s',bv+'es',bv+'ed'}:
                    return f'sau trợ động từ {quote(aux)} phải dùng động từ nguyên mẫu {quote(bv)}, không chia động từ chính thêm lần nữa'
    if re.search(r'\b(?:am|is|are|was|were)\b',b) and re.search(r'\w+ing\b',b):
        if a.startswith('not ') or (a.endswith('ing') and len(a.split())==1):
            return 'thiếu động từ be đã chia; V-ing riêng lẻ không tạo được vị ngữ tiếp diễn'
        if re.sub(r'\b(?:am|is|are|was|were)\s+', '', b)==a:
            return 'thiếu động từ be đã chia trước V-ing'
    return None

PREPS={'at':'tại một điểm/thời điểm hoặc trong một số kết hợp cố định',
       'in':'trong không gian, khoảng thời gian hoặc trạng thái',
       'on':'trên bề mặt, vào ngày hoặc trong một số kết hợp cố định',
       'for':'cho, vì hoặc trong khoảng thời gian', 'of':'của hoặc quan hệ giữa hai danh từ',
       'to':'hướng tới một đối tượng/đích đến hoặc giới từ trong kết hợp cố định',
       'with':'với, cùng hoặc bằng một công cụ', 'by':'bởi, bằng phương thức hoặc trước một hạn chót',
       'about':'về một chủ đề', 'from':'từ một điểm xuất phát/nguồn gốc',
       'into':'vào bên trong hoặc chuyển sang một trạng thái', 'onto':'lên trên bề mặt',
       'over':'phía trên hoặc vượt qua', 'under':'ở dưới', 'between':'giữa các đối tượng phân biệt',
       'among':'giữa/trong một nhóm', 'through':'xuyên qua', 'across':'qua phía bên kia',
       'out':'ra ngoài', 'up':'lên', 'down':'xuống', 'off':'rời khỏi/tách ra',
       'away':'đi xa/ra xa', 'back':'trở lại', 'after':'sau/theo sau', 'before':'trước',
       'against':'chống lại/tựa vào', 'without':'không có', 'within':'trong phạm vi',
       'until':'đến tận', 'during':'trong suốt khoảng/sự kiện', 'since':'kể từ một mốc',
       'towards':'hướng về', 'around':'xung quanh', 'beyond':'vượt ra ngoài'}

MODALS={'can':'khả năng hoặc sự cho phép', 'could':'khả năng trong quá khứ, khả năng giả định hoặc lời đề nghị lịch sự',
        'may':'sự cho phép hoặc khả năng có thể xảy ra', 'might':'khả năng chưa chắc chắn',
        'must':'sự bắt buộc hoặc suy luận chắc chắn', 'should':'lời khuyên hoặc điều được kỳ vọng',
        'ought to':'lời khuyên/trách nhiệm', 'have to':'sự cần thiết/bắt buộc',
        'has to':'sự cần thiết/bắt buộc', 'had to':'sự bắt buộc trong quá khứ',
        'need to':'sự cần thiết', 'will':'dự đoán, quyết định hoặc lời hứa',
        'would':'giả định, thói quen quá khứ hoặc tương lai trong quá khứ',
        'shall':'lời đề nghị/gợi ý với I hoặc we trong cách dùng thường gặp'}

def modal_description(s):
    a=canonical(s)
    negatives={"mustn't":'sự cấm đoán',"don't have to":'không bắt buộc',"doesn't have to":'không bắt buộc',
               "needn't":'không cần thiết',"can't":'không thể hoặc không được phép',
               "cannot":'không thể hoặc không được phép',"couldn't":'không thể trong quá khứ hoặc trong tình huống giả định',
               "shouldn't":'lời khuyên không nên làm',"won't":'dự đoán/lời hứa phủ định hoặc sự không sẵn lòng',
               "wouldn't":'giả định phủ định hoặc sự không sẵn lòng trong quá khứ'}
    for key,meaning in sorted({**MODALS,**negatives}.items(),key=lambda x:-len(x[0])):
        if a==key or a.startswith(key+' '):
            if a.startswith(key+' have '):
                meanings={'must':'suy luận chắc chắn về việc đã xảy ra',"can't":'suy luận rằng sự việc đã không xảy ra',
                          "couldn't":'suy luận rằng sự việc đã không xảy ra hoặc khả năng quá khứ không có',
                          'should':'điều đáng lẽ nên xảy ra trong quá khứ hoặc kết quả được kỳ vọng',
                          "shouldn't":'điều đáng lẽ không nên làm trong quá khứ',
                          "needn't":'việc đã làm nhưng thực ra không cần thiết',
                          'may':'khả năng sự việc đã xảy ra', 'might':'khả năng sự việc đã xảy ra',
                          'could':'khả năng trong quá khứ, có thể mang nghĩa đã không thành hiện thực',
                          'would':'kết quả giả định trong quá khứ'}
                return 'modal + have + quá khứ phân từ, diễn tả '+meanings.get(key,meaning+' hướng về quá khứ')
            return quote(key)+' diễn tả '+meaning
    return None

def verb_form(s):
    a=canonical(s)
    if re.match(r'^(?:not )?to have been\b',a):return 'nguyên mẫu hoàn thành với to have been'
    p=re.match(r'^(?:not )?to have\s+(\w+)\b',a)
    if p and (p[1].endswith('ed') or p[1] in {v[1] for v in IRREGULAR.values()}):return 'nguyên mẫu hoàn thành (to have + quá khứ phân từ)'
    if re.match(r'^(?:not )?to be \w+ing\b',a):return 'nguyên mẫu tiếp diễn (to be + V-ing)'
    if re.match(r'^(?:not )?to be\b',a):return 'nguyên mẫu với to be'
    if re.match(r'^(?:not )?to \w+ing\b',a):return 'to đi trước dạng V-ing; chỉ hợp khi to là giới từ, không phải dấu hiệu nguyên mẫu'
    if re.match(r'^(?:not )?to\b',a):return 'động từ nguyên mẫu có to'
    if re.match(r'^(?:not )?having been\b',a):return 'dạng hoàn thành bị động having been + quá khứ phân từ'
    if re.match(r'^(?:not )?having\b',a):return 'dạng having + quá khứ phân từ, nhấn mạnh hành động xảy ra trước'
    if re.match(r'^(?:not )?being\b',a):return 'dạng being, dùng trong cấu trúc V-ing hoặc bị động V-ing'
    if re.match(r'^(?:not )?\w+ing\b',a):return 'dạng V-ing'
    if a.split() and (a.split()[0] in IRREGULAR or any(p=='v' for p,_ in LEX.get(a.split()[0],[]))):return 'động từ nguyên mẫu không to (hoặc hiện tại đơn chưa thêm đuôi)'
    if re.match(r'^\w+(?:ed|en)\b',a) or a.split() and a.split()[0] in {v for forms in IRREGULAR.values() for v in forms}:return 'dạng quá khứ/quá khứ phân từ'
    return 'dạng động từ/cụm từ '+quote(s)

def is_passive(s):
    z=canonical(s)
    parts=set(v[1] for v in IRREGULAR.values())
    m=re.search(r'\b(?:am|is|are|was|were|be|been|being)\s+(?:(?:not|already|just|never|ever|recently)\s+)*(\w+)\b',z)
    return bool(m and (m[1] in parts or m[1].endswith('ed')))

def fragment(q,opt):
    before,_,after=q.partition('___')
    before=' '.join(before.split()[-3:]);after=re.sub(r'^\s*\([^)]*\)\s*','',after)
    after=' '.join(after.split()[:3])
    return flat(before+' '+opt+' '+after)

def describe(opt, q):
    z=canonical(opt)
    t=q['t']
    if ('Liên từ' in t or 'Từ nối' in t) and z in LINKS:return LINKS[z]
    if 'Lượng từ' in t and z in QUANT:return QUANT[z]
    if 'Mệnh đề quan hệ' in t and z in REL:return REL[z]
    if 'Mạo từ' in t and z in ART:return ART[z]
    if any(k in t for k in ['Thì ','Phối thì','Câu gián tiếp','Câu điều kiện','Câu ước','Giả định']):
        return tense(opt)
    if z in LEX:
        return '; '.join(POS.get(p,p)+' nghĩa là '+vi for p,vi in LEX[z])
    if z in EXTRA_LEX:return 'mang nghĩa '+EXTRA_LEX[z]
    words=z.split()
    if words:
        first=words[0];roots=[]
        roots += [k for k,v in IRREGULAR.items() if first in v]
        if first.endswith('ing'):roots += [first[:-3],first[:-3]+'e',first[:-4] if len(first)>4 and first[-4]==first[-5] else first[:-3]]
        if first.endswith('ed'):roots += [first[:-2],first[:-1]]
        for root in roots:
            lemma=' '.join([root]+words[1:])
            if lemma in EXTRA_LEX:return 'là dạng của '+quote(lemma)+', nghĩa là '+EXTRA_LEX[lemma]
            if lemma in LEX:return 'là dạng của '+quote(lemma)+', nghĩa là '+'; '.join(vi for _,vi in LEX[lemma])
    return None

def comparison(q,opt,rule):
    correct=q['o'][q['a']]; a=canonical(opt);b=canonical(correct);t=q['t']
    reason=morphology_reason(opt,correct) if not any(k in t for k in ['Cụm từ','Thành ngữ','Lượng từ','Cấu tạo từ','Giới từ','Mạo từ']) else None
    if reason:return reason,'morphology'
    if 'used to' in a and 'used to' in b:
        if re.search(r'\b(?:is|am|are|was|were|be|get|gets|got) used to\b',a):
            if re.search(r'used to have\b',a):return 'sai cấu trúc: be/get used to chỉ sự quen thuộc, sau to cần danh từ hoặc V-ing (having); không diễn tả trực tiếp một thói quen đã chấm dứt','used_to'
            return 'diễn tả sự quen thuộc hoặc quá trình làm quen, khác với thói quen/trạng thái quá khứ đã chấm dứt mà câu đang nói','used_to'
        if a.endswith('having') and b.endswith('have'):return 'sai dạng động từ: used to chỉ thói quen quá khứ phải đi với động từ nguyên mẫu have, không dùng having','used_to'
    if any(k in t for k in ['Giới từ','Cụm động từ','Cụm từ cố định','Thành ngữ']) and a in PREPS:
        return f'thường mang nghĩa {PREPS[a]}. Ghép vào chỗ trống sẽ thành {quote(fragment(q["q"],opt))}, khác cách kết hợp cần dùng để diễn đạt nghĩa của câu: {rule}','preposition_collocation'
    if any(k in t for k in ['Danh động từ','Động từ nguyên mẫu','Các dạng động từ','Mệnh đề rút gọn']):
        aa,bb=split_forms(opt),split_forms(correct)
        if len(aa)==len(bb)>1:
            changes=[f'chỗ trống {j+1} dùng {quote(oa)} ({verb_form(oa)}) thay vì {quote(ob)}' for j,(oa,ob) in enumerate(zip(aa,bb)) if oa!=ob]
            return '. '.join(changes)+f'. Dạng bổ ngữ và quan hệ giữa các hành động phải phù hợp với cấu trúc: {rule}','verb_complement'
        if is_passive(opt)!=is_passive(correct):
            return f'dùng {verb_form(opt)}, khác cả dạng bổ ngữ hoặc vai trò chủ động/bị động cần diễn đạt trong câu: {rule}','verb_complement'
        return f'là {verb_form(opt)}; vị trí này cần {verb_form(correct)}. Cấu trúc chi phối là: {rule}','verb_complement'
    if 'Câu bị động' in t or ('Thì ' in t and 'bị động' in rule and is_passive(opt)!=is_passive(correct)):
        pa,pb=is_passive(opt),is_passive(correct)
        if pa!=pb:
            return ('chưa tạo được dạng bị động be + quá khứ phân từ' if pb else 'đưa động từ sang bị động')+f', không khớp vai trò thực hiện/nhận hành động của chủ ngữ: {rule}','voice'
        da,db=tense(opt),tense(correct)
        if da and db and da!=db:return f'có thể bị động nhưng dùng {da}; câu yêu cầu {db}: {rule}','passive_tense'
        return f'cấu trúc động từ này chưa phù hợp với dạng bị động/chủ động và mốc thời gian cần dùng: {rule}','passive_structure'
    if 'khuyết thiếu' in t or ('Câu gián tiếp' in t and modal_description(opt)):
        md=modal_description(opt)
        if md:return md+f'; khác với ý nghĩa/cách lùi thì cần dùng ở đây: {rule}','modal_meaning'
    if 'Hòa hợp chủ ngữ' in t:
        return f'dùng dạng {quote(opt)}; cần xác định danh từ trung tâm của chủ ngữ rồi chọn số và thì phù hợp: {rule}','subject_agreement'
    if 'Mạo từ' in t and len(split_forms(opt))==len(split_forms(correct)) and len(split_forms(opt))>1:
        differences=[]
        for j,(oa,ob) in enumerate(zip(split_forms(opt),split_forms(correct))):
            if oa!=ob:differences.append(f'chỗ trống {j+1} dùng {quote(oa)} thay vì {quote(ob)}')
        return ', '.join(differences)+f'; đối chiếu tính xác định và loại danh từ ở từng vị trí: {rule}','multiple_articles'
    if any(k in t for k in ['Thì ','Phối thì','Câu điều kiện','Giả định','Câu ước']):
        aa,bb=split_forms(opt),split_forms(correct)
        if len(aa)==len(bb) and len(aa)>1:
            details=[]
            for j,(oa,ob) in enumerate(zip(aa,bb)):
                if oa!=ob:details.append(f'vị trí {j+1} dùng {quote(oa)} ({tense(oa) or verb_form(oa)}) thay vì {quote(ob)}')
            return '; '.join(details)+f'. Cần giữ đúng quan hệ thời gian giữa các vế: {rule}','multiple_verbs'
    if 'Câu điều kiện' in t or 'Giả định' in t or 'Câu ước' in t:
        form=modal_description(opt) or tense(opt) or verb_form(opt)
        return f'dùng {form}. Cần phân biệt mốc thời gian, mức độ giả định và dạng động từ: {rule}','conditional'
    if 'Đảo ngữ' in t:
        return f'không tạo đúng cặp từ dẫn hoặc thứ tự trợ động từ–chủ ngữ của cấu trúc đang xét: {rule}','inversion'
    if 'Mạo từ' in t and a in ART and b in ART:
        if {a,b}=={'a','an'}:return ART[a]+f'; âm đầu của từ theo sau trong câu này đòi hỏi {quote(correct)}','article'
        return ART[a]+f'; cách xác định danh từ trong câu này cần {quote(correct)} theo quy tắc đã nêu','article'
    if ('Liên từ' in t or 'Từ nối' in t) and a in LINKS:
        return LINKS[a]+f'; không thể hiện quan hệ ý nghĩa/cấu trúc mà {quote(correct)} thiết lập trong câu này','connector'
    if 'Lượng từ' in t and a in QUANT:
        return QUANT[a]+f'; cần đối chiếu loại danh từ và ý số lượng ở đây: {rule}','quantifier'
    if 'Mệnh đề quan hệ' in t and a in REL:
        return REL[a]+f'; chức năng còn thiếu trong mệnh đề này cần {quote(correct)}: {rule}','relative'
    if any(k in t for k in ['So sánh hơn','So sánh nhất']):
        # Distinguish the actual form error before falling back to the shared rule.
        irregular={'better':('good','well'),'worse':('bad','badly'),'best':('good','well'),'worst':('bad','badly'),'less':('little',),'least':('little',)}
        for form,roots in irregular.items():
            if re.search(r'\b'+form+r'\b',b) and any(re.search(r'\b'+root+r'(?:er|est)?\b',a) for root in roots):
                return f'dùng sai dạng so sánh bất quy tắc: {"/".join(roots)} có dạng cần dùng là {form}, không tạo dạng more/most + từ gốc hoặc thêm đuôi -er/-est máy móc','comparison'
        if b.startswith('as ') and b.endswith(' as'):
            if ' than' in a:return 'than thuộc cấu trúc so sánh hơn, trong khi câu đang so sánh mức độ ngang bằng hoặc phủ định ngang bằng với as ... as','comparison'
            if ' that' in a:return 'so ... that là cấu trúc chỉ mức độ dẫn đến kết quả (quá/đến nỗi), khác với as ... as so sánh hai đối tượng','comparison'
            return 'so sánh bằng cần cặp as + tính từ/trạng từ + as; sau phủ định cũng có thể dùng so ... as, nhưng phương án này không tạo đầy đủ cặp đó','comparison'
        if b.startswith(('more ','the most ','most ')) and re.search(r'\w+(?:er|est)\b',a) and not a.startswith(('more ','most ','the most ')):
            return f'thêm đuôi -er/-est vào từ dài hoặc trạng từ cần cấu trúc more/most. Dạng cần dùng trong câu là {quote(correct)}','comparison'
        if (a.startswith(('more ','most ')) and re.search(r'\b\w+(?:er|est)\b',b) and not b.startswith(('more ','most ','the most '))):
            return f'dùng more/most với dạng từ gốc trong khi dạng so sánh thông dụng của từ trong câu là {quote(correct)} với đuôi -er/-est','comparison'
        if re.search(r'\b(?:more|most) \w+(?:er|est)\b',a):return 'ghép hai dấu hiệu so sánh (more/most và đuôi -er/-est) trong cùng một tính từ, không đúng cấu trúc đang xét','comparison'
        if a.endswith('est') or a.startswith('most '):return 'là dạng so sánh nhất; câu này cần cấu trúc so sánh '+('hơn' if 'hơn' in t else 'nhất với dạng từ và mạo từ đúng')+f' như {quote(correct)}','comparison'
        if a.endswith('er') or a.startswith('more '):return f'dùng dạng so sánh nhưng chưa đúng cấu trúc/dạng từ cần điền ở đây: {rule}','comparison'
        return f'chưa tạo đúng dạng so sánh cần dùng trong câu: {rule}','comparison'
    if 'Trật tự tính từ' in t:
        actual=a.split();expected=b.split()
        if len(actual)==len(expected) and set(actual)==set(expected) and len(set(actual))==len(actual):
            inversions=[(first,second) for i,first in enumerate(expected) for second in expected[i+1:] if actual.index(first)>actual.index(second)]
            if inversions:
                detail='. '.join(f'đặt {quote(second)} trước {quote(first)}, trong khi thứ tự thông dụng theo OSASCOMP của cụm này là {quote(first)} trước {quote(second)}' for first,second in inversions[:3])
                return detail+f'. Cụm đầy đủ cần thứ tự {quote(correct)}','adjective_order'
        return f'sắp các tính từ theo thứ tự {quote(opt)}; câu này cần thứ tự {quote(correct)} theo nhóm nghĩa tính từ đã phân tích ở trên','adjective_order'
    if 'Câu hỏi đuôi' in t:
        aa=re.sub(r'[^a-z\s\x27]','',a).split();bb=re.sub(r'[^a-z\s\x27]','',b).split()
        changes=[]
        if aa and bb and aa[0]!=bb[0]:changes.append(f'dùng {quote(aa[0])} thay vì trợ động từ/cực tính {quote(bb[0])}')
        if aa and bb and aa[-1]!=bb[-1]:changes.append(f'dùng đại từ {quote(aa[-1])} thay vì {quote(bb[-1])}')
        return '; '.join(changes)+f'. Cần khớp với vế chính theo phân tích: {rule}','question_tag'
    if 'Các cấu trúc đồng tình' in t:
        if a in ('too','either','neither','so'):
            meaning={'too':'dùng cuối câu đồng tình khẳng định','either':'dùng cuối câu đồng tình phủ định','neither':'đứng đầu cấu trúc đồng tình phủ định với đảo trợ động từ','so':'đứng đầu cấu trúc đồng tình khẳng định với đảo trợ động từ'}[a]
            return f'{meaning}; vị trí và cực tính trong lời đáp này cần {quote(correct)}','agreement'
        return f'trợ động từ trong {quote(opt)} thuộc cấu trúc/thì khác với lời nói trước. Phải giữ trợ động từ tương ứng, rồi chia theo chủ ngữ mới: {rule}','agreement'
    if 'Câu mệnh lệnh' in t:
        if a.startswith("don't to "):return 'sau don’t của mệnh lệnh phủ định cần động từ nguyên mẫu không to','imperative'
        if a.startswith(("let's",'let us')):
            return 'sau let us/let’s cần động từ nguyên mẫu không to. Khi phủ định, dạng thông dụng là let’s not + động từ nguyên mẫu','imperative'
        if a.startswith('to ') or a.startswith('never to '):return 'động từ nguyên mẫu có to không tạo mệnh lệnh trực tiếp; cần động từ nguyên mẫu không to','imperative'
        if re.search(r'\b\w+ing\b',a):return 'dạng V-ing đứng ở vị trí cần động từ nguyên mẫu làm mệnh lệnh; mệnh lệnh phủ định dùng don’t + động từ nguyên mẫu','imperative'
        return f'động từ trong lời yêu cầu cần dùng ở dạng nguyên mẫu theo cấu trúc: {rule}','imperative'
    if 'Cấu tạo từ' in t or 'Trạng từ' in t:
        d=describe(opt,q)
        if d:return d+f'; loại từ/nghĩa này không đáp ứng vị trí cần điền: {rule}','word_formation'
        if re.fullmatch(r'[a-z]+ly',a):return f'là dạng trạng từ; chức năng hoặc nghĩa của từ này không phù hợp ở vị trí đang xét: {rule}','word_form_suffix'
        if re.fullmatch(r'[a-z]+(?:ity|ness|ment|tion|sion|er)',a):return f'có hình thức danh từ hoặc dạng so sánh; ở vị trí này cần {quote(correct)} để đáp ứng cấu trúc và nghĩa: {rule}','word_form_suffix'
        return f'đưa {quote(opt)} vào câu sẽ tạo {quote(fragment(q["q"],opt))}; cách dùng từ cần chọn ở đây là {quote(correct)}: {rule}','word_form_context'
    if any(k in t for k in ['Thì ','Phối thì']):
        da,db=tense(opt),tense(correct)
        if da and db and da!=db:
            # Make the contrast depend on the actual question's time cues.
            cue=re.search(r'\b(?:every\s+(?:day|week|month|morning|evening|year|night|Sunday|Monday)|usually|often|always|normally|yesterday|last\s+(?:night|week|month|year)|right now|at the moment|this time next\s+(?:week|month|year)|by the time|tomorrow|ago|so far|since\s+\d{4})\b',q['q'],re.I)
            if cue:
                return f'dùng {da}. Đề chọn {db} khi xét dấu hiệu {quote(cue[0])} và quan hệ thời gian đã giải thích ở trên','tense_contrast'
            return f'dùng {da}. Đề chọn {db} theo ngữ cảnh của câu đã phân tích ở trên','tense_contrast'
    d=describe(opt,q)
    if d:return d+f'; không được chọn trong ngữ cảnh này vì: {rule}','definition_context'
    if any(k in t for k in ['Cụm từ cố định','Cụm động từ','Thành ngữ','Giới từ']):
        return f'tạo cách kết hợp {quote(fragment(q["q"],opt))}; không diễn đạt kết hợp cố định/nghĩa mà câu cần. Cách dùng trong câu này là: {rule}','collocation_context'
    if 'Lượng từ' in t:
        aa,bb=split_forms(opt),split_forms(correct)
        if len(aa)==len(bb) and len(aa)>1:
            changes=[f'chỗ {j+1}: {quote(oa)} thay vì {quote(ob)}' for j,(oa,ob) in enumerate(zip(aa,bb)) if oa!=ob]
            return '; '.join(changes)+f'. Phải xét đồng thời danh từ đếm được/không đếm được, số lượng và sự hòa hợp: {rule}','quantifier_combination'
        return f'cụm {quote(opt)} chưa đáp ứng loại danh từ hoặc số lượng cần diễn đạt: {rule}','quantifier_structure'
    if 'Mệnh đề quan hệ' in t:
        if a in REL:return REL[a]+f'; không phù hợp với chức năng đang xét: {rule}','relative'
        return f'dùng cấu trúc {quote(opt)}; cần phân biệt mệnh đề đủ chủ ngữ–động từ với dạng rút gọn: {rule}','relative_structure'
    if 'Mệnh đề danh từ' in t or 'Cấu trúc so...that' in t:
        return f'cụm {quote(opt)} không được chọn theo cấu trúc/ý nghĩa của câu nguồn; yêu cầu về chủ ngữ, liên từ và thành phần bổ sung là: {rule}','clause_structure'
    if 'Câu gián tiếp' in t:
        return f'cách tường thuật {quote(opt)} chưa khớp dạng bổ ngữ, chủ thể hoặc mốc thời gian được yêu cầu: {rule}','reported_structure'
    if any(k in t for k in ['Thì ','Phối thì','khuyết thiếu','Cấu trúc tổng hợp']):
        md=modal_description(opt)
        if md:return md+f'; không diễn đạt ý của đáp án nguồn trong câu này: {rule}','modal_context'
        return f'dạng {quote(opt)} chưa khớp cách chia động từ/cấu trúc của đáp án nguồn: {rule}','verb_structure'
    return f'không được chọn theo cách hiểu của đề; đối chiếu trực tiếp với yêu cầu của chỗ trống: {rule}','contextual_review'

def polish_reason(reason, rule, option):
    # A source definition can already name the option. Avoid printing its name twice.
    reason=reason.strip(' .;:-')
    if reason.lower().startswith(option.lower()+':'):
        reason=reason[len(option)+1:].lstrip()
    # The common rule appears in the introduction. Do not repeat that entire paragraph
    # three times in the option discussion; preserve the distinct reason for each choice.
    if reason.endswith(rule):
        text=reason[:-len(rule)].rstrip(' ;:.')
        text=re.sub(r'\s*(?:Kết hợp đúng dùng [^:]+|Cách dùng trong câu này là|Cấu trúc chi phối là|Cần khớp với vế chính theo phân tích|không được chọn trong ngữ cảnh này vì|khác với ý nghĩa/cách lùi thì cần dùng ở đây|đối chiếu trực tiếp với yêu cầu của chỗ trống|cần đối chiếu loại danh từ và ý số lượng ở đây|cần phân biệt mệnh đề đủ chủ ngữ–động từ với dạng rút gọn|cần xác định danh từ trung tâm của chủ ngữ rồi chọn số và thì phù hợp)\s*$', '', text, flags=re.I).rstrip(' ;:.')
        if len(text)>45 and any(term in text for term in ('nghĩa là','nghĩa ', 'đi với','thiếu ', 'thừa ', 'danh từ','trạng từ','tính từ','dạng V-ing','trợ động từ','hiện tại','quá khứ','tương lai')):reason=text
    return reason

def fix_unpaired_quotes(s):
    # Some OCR source lines have a missing closing quote. Drop only the
    # unmatched mark so the surrounding explanation is readable.
    if s.count('“')!=s.count('”'):
        stack=[];unmatched=[]
        for i,c in enumerate(s):
            if c=='“':stack.append(i)
            elif c=='”':
                if stack:stack.pop()
                else:unmatched.append(i)
        remove=set(stack+unmatched)
        s=''.join(c for i,c in enumerate(s) if i not in remove)
    if s.count('"')%2:s=s.replace('"','')
    return s

def main():
    parser=argparse.ArgumentParser();parser.add_argument('--apply',action='store_true');args=parser.parse_args()
    overrides=json.loads((HERE/'overrides.json').read_text()) if (HERE/'overrides.json').exists() else {}
    out=copy.deepcopy(BASE);audit=[];stats=collections.Counter()
    for q in out:
        old=q['e']; correct=q['o'][q['a']];src=SOURCES.get(q['id']);override=overrides.get(q['id'],{})
        rule,vi=re.split(r'\s+Dịch:\s*', re.sub(r'^Đáp án\s+[A-D]\.\s*Giải thích:\s*','',old),maxsplit=1)
        rule=letters(rule,q['o']);vi=letters(vi,q['o']) if re.search(r'(?:đáp án|loại|chọn)\s+[A-D]\b',vi,re.I) else vi
        rule=override.get('rule',rule);vi=override.get('vi',vi)
        if 'rule' in override:rule=letters(rule,q['o'])
        rule=fix_unpaired_quotes(rule);vi=fix_unpaired_quotes(vi)
        raw,notes,shared=source_notes(src) if src else ('',{},'')
        if q['id'] in OLD_QC or override.get('omit_source'):raw='';notes={};shared=''
        # Use source detail only where the document actually supplies an option discussion.
        # General source reasoning is already represented by the corrected baseline rule.
        grouped_detail=bool(raw and re.search(r'\b(?:[Ll]oại|[Cc]họn|[Đđ]áp án|[Pp]hương án|tương tự)\s+(?:cả\s+)?[A-D]\b|\b[A-D]\s+(?:và|hay|hoặc|&)\s+[A-D]\b',raw) and len(raw)>len(rule)*0.8)
        reuse=bool(notes or grouped_detail)
        source_text=fix_unpaired_quotes(letters(shared,src['opts'])) if reuse else ''
        if source_text:
            source_text=flat(source_text).strip(' .;:-=>')
            source_text=re.sub(r'\s*[-=]>\s*',' ',source_text)
        parts=[];methods=[]
        for i,opt in enumerate(q['o']):
            if opt in override.get('options',{}):
                reason=override['options'][opt];method='reviewed_override'
            elif i==q['a']:
                reason=('là phương án được lưu trong khóa nguồn; xem lưu ý về đề ở trên' if q['id'] in OLD_QC or override.get('flag') else 'đúng theo quy tắc và nghĩa của câu đã phân tích ở trên')
                if notes:
                    letter=next((chr(65+j) for j,v in enumerate(src['opts']) if norm(v)==norm(opt)),None)
                    if notes.get(letter):reason=letters(notes[letter],src['opts'])+'; '+reason
                method='correct'
            else:
                letter=next((chr(65+j) for j,v in enumerate(src['opts']) if norm(v)==norm(opt)),None) if src else None
                note=notes.get(letter,'')
                reason,method=comparison(q,opt,rule)
                # Preserve source-specific analysis instead of guessing a new grammatical rule.
                if note:
                    note=letters(note,src['opts'])
                    if re.search(r'sai|không (?:phù hợp|đúng|hợp|dùng|thể dùng)|thiếu|thừa|[Ll]oại|chỉ dùng|phải|cần|[Vv]ì',note):
                        reason=note;method='source_analysis'
                    else:
                        reason=note+'; '+reason;method='source_definition_context'
            reason=fix_unpaired_quotes(polish_reason(reason,rule,opt))
            parts.append(sentence(quote(opt)+': '+reason));methods.append(method);stats[method]+=1
        explanation=f'Đáp án đúng: {quote(correct)}. Giải thích: {sentence(rule)} '
        if source_text:explanation+='Phân tích trong tài liệu: '+sentence(source_text)+' '
        explanation+='Phân tích từng lựa chọn: '+' '.join(parts)+' Dịch: '+vi
        q['e']=flat(explanation)
        if override.get('full_e'):q['e']=flat(override['full_e'])
        audit.append({'id':q['id'],'source':{'doc':src['doc'],'line':src['line'],'end_line':src['end_line']} if src else None,
                      'source_option_detail_reused':reuse,'methods':methods,'source_review':q['id'] in OLD_QC or bool(override.get('flag'))})
    (HERE/'batches').mkdir(exist_ok=True)
    for start in range(0,len(out),200):
        (HERE/'batches'/f'{start+1:04d}-{min(start+200,len(out)):04d}.json').write_text(json.dumps([{'id':q['id'],'e':q['e']} for q in out[start:start+200]],ensure_ascii=False,indent=2)+'\n')
    (HERE/'draft.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n')
    (HERE/'progress.json').write_text(json.dumps({'total':len(out),'drafted':len(out),'source_matched':len(SOURCES),'source_option_detail_reused':sum(a['source_option_detail_reused'] for a in audit),'methods':stats,'items':audit},ensure_ascii=False,indent=2)+'\n')
    if args.apply:
        path=APP/'public/data/grammar.json';current=json.loads(path.read_text())
        assert [{k:v for k,v in q.items() if k!='e'} for q in current]==[{k:v for k,v in q.items() if k!='e'} for q in BASE], 'Concurrent data changes: review before applying'
        assert len(out)==3822 and all(q['e']!=old['e'] for q,old in zip(out,BASE))
        for q in out:
            assert not re.search(r'Đáp án\s+[A-D]\b',q['e'],re.I),q['id']
            assert q['e'].startswith('Đáp án đúng: '+quote(q['o'][q['a']])+'.'),q['id']
            assert '\n' not in q['e'] and '\r' not in q['e'] and ' Dịch: ' in q['e'],q['id']
            assert all(quote(o)+': ' in q['e'] for o in q['o']),q['id']
        # Replace the data atomically after completing all the checks.
        temporary=path.with_suffix('.json.dot37.tmp')
        temporary.write_text(json.dumps(out,ensure_ascii=False,indent=1)+'\n')
        temporary.replace(path)
    print(json.dumps({'drafted':len(out),'source_option_detail_reused':sum(a['source_option_detail_reused'] for a in audit),'methods':stats},ensure_ascii=False,indent=2))

if __name__=='__main__':main()
