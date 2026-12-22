"""Edit the saved dot37 explanations without changing any question or answer key."""
import argparse
import collections
import gzip
import json
import re
from pathlib import Path

HERE = Path(__file__).resolve().parent
APP = HERE.parent.parent


def read_gzip(name):
    return json.loads(gzip.decompress((HERE / name).read_bytes()))


def quote(value):
    return '“' + value + '”'


def flat(value):
    return re.sub(r'\s+', ' ', value).strip()


def sentences(value):
    return [s.strip() for s in re.split(r'(?<=[.!?])\s+', value) if s.strip()]


def sentence(value):
    return value.strip(' ;:.') + '.'


def key(value):
    return flat(value).casefold().rstrip(' .!?;:')


def duplicate_sentences(value):
    counts = collections.Counter(s.strip() for s in sentences(value) if len(s.strip()) > 15)
    return [s for s, n in counts.items() if n > 1]


# These are the stock transitions immediately before the copied correct-answer rule.
# Their content is in paragraph 1; retain the preceding option-specific diagnosis.
TAILS = [
    r'khác cách kết hợp cần dùng để diễn đạt nghĩa của câu',
    r'Cách dùng trong câu này là', r'Cấu trúc chi phối là',
    r'Kết hợp đúng dùng [^:]+', r'Cần khớp với vế chính theo phân tích',
    r'không được chọn trong ngữ cảnh này vì',
    r'khác với ý nghĩa/cách lùi thì cần dùng ở đây',
    r'không diễn đạt ý của đáp án nguồn trong câu này',
    r'cần đối chiếu loại danh từ và ý số lượng ở đây',
    r'cần phân biệt mệnh đề đủ chủ ngữ–động từ với dạng rút gọn',
    r'cần xác định danh từ trung tâm của chủ ngữ rồi chọn số và thì phù hợp',
    r'Cần phân biệt mốc thời gian, mức độ giả định và dạng động từ',
    r'Cần giữ đúng quan hệ thời gian giữa các vế',
    r'đối chiếu tính xác định và loại danh từ ở từng vị trí',
    r'Phải xét đồng thời danh từ đếm được/không đếm được, số lượng và sự hòa hợp',
    r'loại từ/nghĩa này không đáp ứng vị trí cần điền',
    r'yêu cầu về chủ ngữ, liên từ và thành phần bổ sung là',
    r'động từ trong lời yêu cầu cần dùng ở dạng nguyên mẫu theo cấu trúc',
    r'cần cấu trúc/dạng từ phù hợp với quy tắc đã nêu',
]
TAIL = re.compile(r'(?:[ ;,.]+)?(?:' + '|'.join(TAILS) + r')\s*[:;.]?\s*$', re.I)


def strip_copied_rule(reason, rule):
    copied = flat(rule).rstrip(' .;:')
    if copied and copied in reason:
        reason = reason.replace(copied, '')
        reason = reason.rstrip(' .;:')
        while TAIL.search(reason):
            reason = TAIL.sub('', reason).rstrip(' .;:')
    # The repeated 'Đề chọn ...' sentence recaps the rule at the top. It does not
    # explain the specific distractor, unlike the preceding contrast of forms.
    chunks = sentences(reason)
    if len(chunks) > 1:
        reason = ' '.join(s for s in chunks if not s.startswith('Đề chọn '))
    return reason.strip(' .;:')


# More precise diagnoses for common contrasts in verb form. Only use a rule
# when the actual option form and the question's subject/stem support it.
IRREGULAR_PAST = dict(go='went', do='did', have='had', be='was', read='read', wake='woke',
    eat='ate', see='saw', take='took', give='gave', write='wrote', make='made',
    get='got', come='came', leave='left', run='ran', find='found', buy='bought',
    bring='brought', teach='taught', catch='caught', say='said', think='thought',
    tell='told', drink='drank', drive='drove', fly='flew', swim='swam', sing='sang',
    begin='began', keep='kept', meet='met', sleep='slept', feel='felt', speak='spoke',
    sit='sat', stand='stood', wear='wore', lose='lost', win='won', spend='spent')


def canon(value):
    return flat(value).lower().replace('’', "'")


def stem_hint(q):
    match = re.search(r'\((?:not\s+)?([a-z]+)(?:\s+[^()]*)?\)', q['q'], re.I)
    return match[1].lower() if match else None


def verb_contrast(q, opt, reason):
    a, b = canon(opt), canon(q['o'][q['a']])
    stem = stem_hint(q)
    if not stem or not a.split():
        return reason
    sform = stem[:-1] + 'ies' if re.search(r'[^aeiou]y$', stem) else stem + ('es' if stem.endswith(('s','x','z','ch','sh','o')) else 's')
    past = IRREGULAR_PAST.get(stem, stem + ('d' if stem.endswith('e') else 'ed'))
    first = a.split()[0]
    subject = re.match(r'\s*(I|You|We|They|He|She|It)\s+___', q['q'], re.I)
    if first == sform and subject and subject[1].lower() in ('i','you','we','they'):
        return f'{quote(sform)} là dạng hiện tại đơn ngôi ba số ít, không hòa hợp với chủ ngữ {quote(subject[1])}' + (f'; cấu trúc đang học cần {quote(q["o"][q["a"]])}' if b.split()[0] != stem else '')
    if first == past and past != stem and first != sform and ('hiện tại' in q['t'] or 'tương lai' in q['t']):
        if 'perfect' not in a and b != a:
            return f'{quote(past)} là dạng quá khứ đơn của {quote(stem)}. Dạng này đặt hành động trong quá khứ, không diễn đạt mốc thời gian cần dùng trong câu theo phần giải thích'
    if re.match(r'^(am|is|are)\b', b) and re.search(r'\w+ing\b', b):
        if first in {stem,sform}:
            form = 'nguyên mẫu' if first == stem else 'hiện tại đơn ngôi ba số ít'
            return f'{quote(first)} là dạng {form}, không có trợ động từ be và V-ing để diễn tả hoạt động đang diễn ra/đã được sắp xếp ở đây'
        if first in {'am','is','are'} and not re.search(r'\w+ing\b', a):
            return f'sau be ({first}) trong cấu trúc tiếp diễn cần động từ dạng V-ing, không giữ dạng {quote(a.split()[-1])}'
    return reason


def tag_contrast(q, opt, reason):
    a, b = canon(opt).strip(' ?,.'), canon(q['o'][q['a']]).strip(' ?,.')
    aa, bb = a.split(), b.split()
    if len(aa)<2 or len(bb)<2:
        return reason
    negative = lambda s: "n't" in s or ' not ' in ' '+s+' '
    changes = []
    if aa[-1] != bb[-1]:
        changes.append(f'đại từ {quote(aa[-1])} khác đại từ {quote(bb[-1])} cần dùng để thay chủ ngữ của vế chính')
    def auxiliary(word):
        return {"won't": "will", "can't": "can", "shan't": "shall"}.get(word, word.removesuffix("n't"))
    if auxiliary(aa[0]) != auxiliary(bb[0]):
        changes.append(f'trợ động từ {quote(aa[0])} không khớp với {quote(bb[0])} trong cấu trúc đuôi câu này')
    if negative(a)!=negative(b):
        changes.append('đặt cực tính khẳng định/phủ định ngược với kiểu câu hỏi đuôi mà bài kiểm tra')
    if ' not ' in ' '+a+' ':
        changes.append('vị trí not cần được xét theo trật tự câu hỏi đuôi rút gọn')
    return '; '.join(changes) if changes else reason


def form_description(value):
    """Describe the visibly different grammatical forms, without inferring meaning."""
    a=canon(value).strip(' .?')
    a=a.replace("won't",'will not').replace("can't",'can not')
    a=re.sub(r"n't\b",' not',a)
    if re.match(r'^(?:not )?to have been\b',a):return 'nguyên mẫu hoàn thành với to have been'
    if re.match(r'^(?:not )?to have \w+(?:ed|en)\b',a):return 'nguyên mẫu hoàn thành to have + quá khứ phân từ'
    if re.match(r'^(?:not )?to be\b',a):return 'nguyên mẫu với to be'
    if re.match(r'^(?:not )?to\b',a):return 'nguyên mẫu có to'
    if re.match(r'^(?:not )?having been\b',a):return 'dạng having been (phân từ hoàn thành)'
    if re.match(r'^(?:not )?having\b',a):return 'dạng having + bổ ngữ'
    if re.match(r'^(?:not )?being\b',a):return 'dạng being'
    if re.match(r'^(?:not )?\w+ing\b',a):return 'dạng V-ing'
    modal=re.match(r'^(will|would|shall|should|can|could|may|might|must)\b',a)
    if modal:
        rest=a[modal.end():].strip().removeprefix('not ')
        if rest.startswith('have been '):return 'cấu trúc '+modal[1]+' + have been'
        if rest.startswith('have '):return 'cấu trúc '+modal[1]+' + have'
        if rest.startswith('be '):return 'cấu trúc '+modal[1]+' + be'+(' + V-ing' if re.match(r'be \w+ing\b',rest) else '')
        return 'động từ khuyết thiếu '+modal[1]+' + dạng động từ theo sau'
    m=re.match(r'^(have|has|had)\s+(?:(?:not|already|just|never|ever)\s+)?(\w+)',a)
    if m and (m[2]=='been' or m[2].endswith(('ed','en')) or m[2] in ('gone','done','seen','made','taken','given','written','caught','built','sent','told','bought','found','paid','left','read')):
        return ('quá khứ hoàn thành' if m[1]=='had' else 'hiện tại hoàn thành')+(' với been' if m[2]=='been' else '')
    m=re.match(r'^(am|is|are|was|were)\s+(?:not\s+)?(\w+)',a)
    if m:
        if m[2].endswith('ing'):return ('quá khứ' if m[1] in ('was','were') else 'hiện tại')+' tiếp diễn'
        return 'dạng be đã chia '+quote(m[1])+' kèm '+quote(m[2])
    if re.match(r'^(do|does|did)\b',a):return 'dạng trợ động từ '+quote(a.split()[0])
    if a.split() and a.split()[0] in IRREGULAR_PAST.values() and a.split()[0] not in IRREGULAR_PAST:
        return 'dạng quá khứ của động từ'
    if re.match(r'^\w+(?:ed|en)\b',a):return 'dạng quá khứ hoặc quá khứ phân từ'
    return None


def adjective_contrast(q,opt,reason):
    correct=q['o'][q['a']]
    a,b=canon(opt).split(),canon(correct).split()
    if len(a)==len(b) and set(a)==set(b) and len(set(a))==len(a):
        pairs=[(first,second) for i,first in enumerate(b) for second in b[i+1:] if a.index(first)>a.index(second)]
        if pairs:
            errors=', '.join(quote(second)+' trước '+quote(first) for first,second in pairs)
            return f'sai thứ tự ở các cặp {errors}; theo trật tự tính từ của cụm danh từ này, mỗi cặp trên cần đảo lại vị trí'
    return reason


def structural_contrast(q, opt, reason, method):
    a,b=canon(opt),canon(q['o'][q['a']])
    correct=q['o'][q['a']]
    form=form_description(opt)
    target=form_description(correct)
    if method in ('voice','passive_structure','passive_tense'):
        if form and target and form!=target:
            return f'{form} ({quote(opt)}), khác dạng {target} cần dùng; '+reason
        if form:return f'{form}; '+reason
        return reason
    if method in ('clause_structure','relative_structure','reported_structure','verb_structure') and form:
        if target and form!=target:
            return f'{form}; chỗ trống cần {target} ({quote(correct)}) theo chức năng đã nêu ở đoạn đầu'
        if quote(opt) in reason:return f'{form}; '+reason
    if method=='inversion':
        if 'no sooner' in a and any(k in b for k in ('hardly','scarcely')):
            return 'No sooner đi với than, còn mệnh đề tiếp theo trong câu dùng when'
        if ('hardly' in a or 'scarcely' in a) and 'no sooner' in b:
            return 'hardly/scarcely thường đi với when; cấu trúc no sooner trong câu yêu cầu than'
        if a.startswith(('as soon as','the minute','when')) and re.search(r'\b(?:had|did|was|were)\s+',q['q'],re.I):
            return 'liên từ thời gian này thường theo sau bởi mệnh đề có trật tự chủ ngữ–động từ thông thường; không trực tiếp tạo đảo ngữ như đầu câu đang có'
        wa,wb=a.split(),b.split()
        if len(wa)==len(wb) and set(wa)==set(wb):
            pairs=[(first,second) for i,first in enumerate(wb) for second in wb[i+1:] if first!=second and wa.index(first)>wa.index(second)]
            if pairs:return 'đặt '+', '.join(quote(second)+' trước '+quote(first) for first,second in pairs[:3])+'; vị trí các thành phần này không theo thứ tự đảo ngữ đã phân tích'
        return f'cụm {quote(opt)} dùng từ dẫn hoặc trợ động từ khác với cấu trúc {quote(correct)} cần kết hợp với phần còn lại của câu'
    if method=='subject_agreement' and form:return f'{form}; '+reason
    if method=='comparison':
        irregular={'better':('good','well'),'best':('good','well'),'worse':('bad','badly'),'worst':('bad','badly'),'less':('little',),'least':('little',)}
        for form,roots in irregular.items():
            if re.search(r'\b'+form+r'\b',b) and any(re.search(r'\b'+root+r'(?:der|er|est)?\b',a) for root in roots):
                return 'dùng dạng so sánh không chuẩn của '+ '/'.join(roots)+f'; dạng bất quy tắc cần dùng là {form}'
    return reason


# Hand-edited examples raised in the task, plus cases where the old rule
# explicitly misclassified an otherwise possible alternative.
SPECIAL = {
 'g_0229': {'rule':'Onto chỉ hướng chuyển động lên bề mặt. Câu mô tả con mèo nhảy từ vị trí khác lên ghế. On cũng có thể dùng với động từ jump để diễn tả đích đến; khóa nguồn ưu tiên onto vì nói rõ hướng chuyển động.', 'options':{
  'into':'chỉ chuyển động vào bên trong; jump into the chair thường gợi ý nhảy vào lòng một chiếc ghế, khác với ý nhảy lên bề mặt ghế',
  'onto':'chỉ rõ con mèo chuyển vị trí lên bề mặt chiếc ghế',
  'on':'jump on the chair cũng có thể mang nghĩa nhảy lên ghế hoặc nhảy trên ghế. Trong bài phân biệt giới từ chỉ hướng, onto diễn tả hướng lên bề mặt rõ hơn'}},
 'g_0021': {'options':{'studies':'là dạng hiện tại đơn ngôi ba số ít, không hòa hợp với I; cũng không diễn đạt việc đang học ngay bây giờ','study':'hòa hợp với I ở hiện tại đơn, nhưng diễn tả thói quen. Right now yêu cầu dạng tiếp diễn trong ngữ cảnh này','am studying':'am hòa hợp với I, studying diễn tả việc học đang diễn ra'}},
 'g_0022': {'options':{'reads':'hiện tại đơn ngôi ba số ít, thường nói về thói quen đọc sách chứ không nhấn mạnh hành động đang diễn ra lúc nói','read':'dạng nguyên mẫu, thiếu đuôi ngôi ba số ít nếu dùng hiện tại đơn và thiếu be + V-ing nếu dùng hiện tại tiếp diễn','is reading':'is hòa hợp với She và reading chỉ hoạt động đang diễn ra'}},
}


SPECIAL.update({
 'g_0150': {'options':{'are':'hòa hợp với many people ở hiện tại, nhưng yesterday đặt sự việc trong quá khứ','is':'dạng hiện tại số ít, không hòa hợp với many people và không khớp mốc yesterday','were':'hòa hợp với many people và diễn tả sự có mặt tại buổi hòa nhạc hôm qua'}},
 'g_0155': {'options':{'do':'trợ động từ hiện tại đơn, không khớp mốc last night','did':'đặt câu hỏi ở quá khứ đơn, theo sau chủ ngữ you là động từ nguyên mẫu do','are':'cần doing nếu dùng trợ động từ be để hỏi về hành động đang diễn ra; are ở hiện tại cũng không khớp last night'}},
 'g_0158': {'options':{'do':'trợ động từ hiện tại đơn, phù hợp câu hỏi về lịch trình hoặc thói quen; khóa bài chọn cách hỏi về việc đã xảy ra','did':'tạo câu hỏi quá khứ đơn với arrive ở dạng nguyên mẫu','are':'nếu dùng are để hỏi kế hoạch đến nơi thì cần arriving; are they arrive không đúng cấu trúc'}},
 'g_0124': {'options':{'Are':'là dạng be đã chia với you/we/they trong câu trần thuật hoặc câu hỏi. Lời mệnh lệnh trực tiếp bỏ chủ ngữ và dùng Be ở đầu câu'}},
 'g_0135': {'options':{'Are':'cần chủ ngữ trong câu trần thuật thông thường. Khi yêu cầu ai kiên nhẫn, dùng Be patient với be ở dạng nguyên mẫu'}},
 'g_0327': {'options':{'if':'sẽ thành điều kiện nếu bạn cố gắng hơn thì bạn không thành công, ngược ý khuyến khích cố gắng','unless':'nghĩa là nếu không; bạn sẽ không thành công nếu không làm việc chăm chỉ hơn','provided that':'nghĩa là miễn là, sẽ đặt việc chăm chỉ hơn thành điều kiện để không thành công, trái ý câu'}},
 'g_0333': {'options':{'If':'mệnh đề If I rich thiếu động từ be; cần If I were rich nếu giữ if','Should':'đảo ngữ điều kiện với Should cần động từ nguyên mẫu sau chủ ngữ, chẳng hạn Should I become rich; Should I rich thiếu động từ','Were':'đảo ngữ giả định, thay If I were rich bằng Were I rich'}},
 'g_0334': {'options':{'If':'If I known thiếu had; điều kiện trái quá khứ cần If I had known','Had':'đảo Had lên trước I và bỏ if, tạo Had I known','Did':'sau did cần động từ nguyên mẫu know, không dùng known và không tạo giả định quá khứ hoàn thành'}},
 'g_0335': {'options':{'unless':'nghĩa là trừ khi; câu sẽ cho mượn xe nếu người kia không hứa lái cẩn thận, trái điều kiện mong muốn','provided that':'miễn là, nêu điều kiện bắt buộc để được mượn xe','in case':'nghĩa là phòng khi, nêu sự chuẩn bị trước một khả năng chứ không đặt điều kiện để được mượn xe'}},
 'g_0336': {'options':{'unless':'trừ khi; câu sẽ mang nghĩa mang ô nếu trời không mưa, trái ý phòng mưa'}},
 'g_0338': {'options':{'unless':'đảo nghĩa của điều kiện phủ định you don’t make any noise; hợp nghĩa khi cho phép ở lại với điều kiện giữ yên lặng thì dùng as long as hoặc if'}},
 'g_adv_8153e3684ab2': {'options':{'Whether':'nêu hai khả năng hoặc mở mệnh đề nghi vấn gián tiếp; không diễn đạt lời cảnh báo nếu không làm việc chăm chỉ','If':'sẽ thành nếu làm việc chăm chỉ hơn thì bị sa thải, ngược nghĩa đe dọa trong câu','However':'thường nối ý tương phản, không tạo mệnh đề điều kiện phủ định ở đây','Unless':'tương đương if ... not, diễn tả sẽ bị sa thải nếu không làm việc chăm chỉ hơn'}},
 'g_adv_f36078c38d2a': {'options':{'if':'sẽ diễn đạt trượt thi nếu bắt đầu ôn bài, trái với ý khuyên ôn tập','until':'nghĩa là cho đến khi, chỉ giới hạn thời gian chứ không nêu điều kiện để tránh trượt','when':'nghĩa là khi, sẽ gắn việc trượt với thời điểm bắt đầu ôn; không hợp lời cảnh báo','unless':'nêu điều kiện phủ định: sẽ trượt nếu không bắt đầu ôn'}},
 'g_adv_170e3d8c21ee': {'options':{'if':'thiết lập điều kiện nhưng không nối tự nhiên lời giục Hurry up với hậu quả sẽ lỡ xe','and':'nối ý cùng chiều; câu cần nêu hậu quả khi không làm theo lời giục','or':'nối mệnh lệnh với hậu quả nếu không thực hiện, tương đương otherwise','as':'thường nêu nguyên nhân hoặc thời điểm, không thể hiện hậu quả mang tính cảnh báo như or'}},
 'g_adv_76323af2cd07': {'options':{'Does':'sau does cần động từ nguyên mẫu, không dùng to call theo cấu trúc này','If':'If she to call thiếu were; có thể viết If she were to call you immediately','Unless':'mệnh đề unless cũng thiếu were và còn mang nghĩa phủ định điều kiện','Were':'đảo Were she to call, tương đương If she were to call'}},
 'g_adv_c7494e5334b3': {'options':{'otherwise':'nghĩa là nếu không thì; là trạng từ nối thường cần dấu câu và nêu hậu quả, không trực tiếp nối điều kiện nộp luận văn','unless':'trừ khi; sẽ thành tốt nghiệp nếu không nộp luận văn đúng hạn, trái ý câu','supposing':'giả sử rằng, có thể mở điều kiện giả định nhưng provided diễn tả điều kiện cần được đáp ứng rõ và tự nhiên hơn trong lời thông báo này','provided':'provided (that) nghĩa là miễn là, nêu điều kiện tốt nghiệp'}},
 'g_adv_52b9b1157974': {'rule':'Get round to (doing something) nghĩa là cuối cùng sắp xếp được thời gian để làm việc đã trì hoãn. Người nói định gọi Annie nhiều ngày nhưng vẫn chưa làm. Câu nguồn dùng It is been; dạng tự nhiên là It has been.', 'options':{'got round to':'hợp nghĩa thu xếp được thời gian làm việc đã trì hoãn, theo sau bởi it hoặc V-ing','got along with':'hòa hợp với ai, nói về quan hệ giữa người với người chứ không diễn tả việc thu xếp thời gian gọi điện','got back at':'trả đũa người nào đó, không có ý trả đũa trong tình huống này','got down on':'mang nghĩa chỉ trích trong một số cách dùng; không kết hợp với it để nói việc cuối cùng làm một việc đã trì hoãn'}},
 'g_adv_b6c203fe189a': {'options':{'looking/ to fix':'stop looking mang nghĩa ngừng nhìn, trái ý dừng lại để nhìn nhận thiệt hại; try to fix ở vế sau đúng','to look/ to fix':'stop to look là dừng để xem xét, try to fix là cố gắng sửa chữa','to look/ fixing':'to look đúng ở vế đầu; try fixing nói thử một phương pháp sửa xem có hiệu quả không, khác ý cố gắng khắc phục trước khi quá muộn','looking/ fixing':'stop looking nói ngừng quan sát; try fixing lại nói thử sửa. Cả hai cách dùng đều khác quan hệ mục đích và nỗ lực trong câu nguồn'}},
 'g_adv_79fc3b778fb6': {'options':{'Scarcely/when':'Scarcely had + chủ ngữ + V3 đi với when để nói vừa mới xảy ra sự việc thứ nhất thì sự việc thứ hai xảy ra','No sooner/when':'No sooner phải bắt cặp với than, không dùng when theo cấu trúc so sánh thời điểm này','No sooner/then':'then nghĩa là sau đó, không thay được than trong cặp No sooner ... than','Hardly/that':'Hardly có cấu trúc tương tự Scarcely, nhưng liên từ cần là when (hoặc before trong một số cách dùng), không phải that'}},
 'g_adv_bfd9f011bbac': {'rule':'Câu gốc nói việc xin lỗi liên tục là không cần thiết (quite unnecessary). Needn’t have + quá khứ phân từ diễn tả một việc đã làm nhưng hóa ra không cần làm. Vế cuối nói người nói hoàn toàn hiểu.', 'options':{"Tom can't have apologized. I quite understand.":'can’t have apologized suy luận rằng việc xin lỗi không thể đã xảy ra, trái với việc Tom đã xin lỗi',"Tom shouldn't have apologized. I quite understand.":'shouldn’t have apologized là nhận xét Tom lẽ ra không nên xin lỗi, sắc thái lời phê bình khác với không cần thiết',"Tom wouldn't have apologized. I quite understand.":'wouldn’t have apologized thường chỉ kết quả phủ định giả định, không nêu sự không cần thiết của việc đã làm',"Tom needn't have apologized. I quite understand.":'needn’t have apologized giữ đúng ý đã xin lỗi dù việc đó không cần thiết'}},
})


def clean_reason(q, info, i):
    opt = q['o'][i]
    label = quote(opt) + ': '
    part = flat(info['parts'][i])
    assert part.startswith(label), (q['id'], opt)
    reason = part[len(label):].strip(' .;:')
    override = SPECIAL.get(q['id'], {}).get('options', {}).get(opt)
    if override:
        return override
    rule = info['rule']
    reason = strip_copied_rule(reason, rule)
    # These fragments were generated mechanically from a window of words around
    # the blank, including unrelated sentence punctuation and other blanks.
    # Keep definitions and grammatical contrasts; retain a compact fragment
    # only when it actually helps identify the alternative's collocation.
    def compact_fragment(match):
        fragment=match[1]
        if '/' in opt or '___' not in q['q'] or q['q'].count('___')!=1:
            return f'dùng {quote(opt)} trong chỗ trống'
        if opt in fragment:
            before,after=fragment.split(opt,1)
            before=re.split(r'[.!?]\s*',before)[-1]
            after=re.split(r'[.!?]\s*',after)[0]
            fragment=flat(before+opt+after).strip(' ,;:')
        return 'ghép thành '+quote(fragment.strip(' .!?'))
    reason=re.sub(r'(?:[Tt]ạo cách kết hợp|[Gg]hép vào chỗ trống sẽ thành)\s+“([^”]*)”',compact_fragment,reason)
    # Remove redundant references to the preceding general explanation. The
    # remaining text retains the source definition or actual grammatical form.
    reason = re.sub(r'\s*;?\s*đúng theo quy tắc và nghĩa của câu đã phân tích ở trên\.?$', '', reason, flags=re.I).strip(' .;:')
    if i == q['a']:
        return reason or 'phù hợp với cấu trúc và nghĩa đã giải thích ở đoạn đầu'
    method = info['methods'][i]
    if any(k in q['t'] for k in ['Thì ', 'Phối thì', 'Các dạng động từ']) and method not in ('reviewed_override','source_analysis'):
        reason = verb_contrast(q,opt,reason)
    if 'Câu hỏi đuôi' in q['t'] and method=='question_tag':
        reason = tag_contrast(q,opt,reason)
    if method=='adjective_order':
        reason=adjective_contrast(q,opt,reason)
    if method not in ('reviewed_override','source_analysis','source_definition_context'):
        reason=structural_contrast(q,opt,reason,method)
    # Remove repeated source labels and the redundant pseudo-sentence created by
    # inserting a choice, when the definition/actual sentence fragment remains.
    if reason.lower().startswith(opt.lower()+':'):
        reason = reason[len(opt)+1:].lstrip()
    reason = reason.rstrip(' ;:.')
    if not reason or reason.startswith(':'):
        reason = f'cách dùng {quote(opt)} không phù hợp với cấu trúc/nghĩa cụ thể của câu đã nêu ở đoạn đầu'
    return reason


def dedup_text(text, seen):
    # Internal punctuation in an English quotation is part of the quoted
    # option/example. Never cut off one side of it while removing sentences.
    quoted=[]
    def protect(match):
        quoted.append(match[0]);return f'⟪Q{len(quoted)-1}⟫'
    protected=re.sub(r'“[^”]*”|"[^"\n]*"',protect,text)
    kept=[]
    for s in sentences(protected):
        s=re.sub(r'⟪Q(\d+)⟫',lambda m:quoted[int(m[1])],s)
        k=key(s)
        if len(k)>15 and k in seen:continue
        kept.append(s)
        if len(k)>15:seen.add(k)
    return ' '.join(kept).strip()


def rewrite(q, info):
    correct=q['o'][q['a']]
    rule=flat(SPECIAL.get(q['id'],{}).get('rule',info['rule']))
    shared=flat(info['shared'])
    vi=flat(info['vi'])
    # The Vietnamese answer translation must be preserved independently.
    seen={key(s) for s in sentences('Dịch: '+vi) if len(key(s))>15}
    rule=dedup_text(rule,seen)
    if shared:shared=dedup_text(shared,seen)
    header=f'Đáp án đúng: {quote(correct)}. Giải thích: {sentence(rule)}'
    if shared:header+=' Phân tích trong tài liệu: '+sentence(shared)
    reasons=[clean_reason(q,info,i) for i in range(len(q['o']))]
    # If distractors genuinely share the same analysis, explicitly list them
    # together once. This keeps the grammatical reason without paraphrasing it
    # merely to evade duplicate-text detection.
    groups=[]
    for i,(opt,r) in enumerate(zip(q['o'],reasons)):
        already=next((g for g in groups if key(g[1])==key(r) and i!=q['a'] and q['a'] not in g[0]),None)
        if already:already[0].append(i)
        else:groups.append(([i],r))
    parts=[]
    for ids,r in groups:
        label=' và '.join(quote(q['o'][i]) for i in ids)
        trimmed=dedup_text(r,seen).strip(' .;:')
        if not trimmed:
            if len(ids)>1:trimmed='cùng mắc lỗi về dạng hoặc nghĩa như phần phân tích ở trên'
            else:trimmed=f'cần đối chiếu {quote(q["o"][ids[0]])} với cách dùng đã phân tích ở đoạn đầu'
        parts.append(sentence(label+': '+trimmed))
    return header+'\n\nPhân tích từng lựa chọn: '+' '.join(parts)+'\n\nDịch: '+vi


def main():
    parser=argparse.ArgumentParser();parser.add_argument('--apply',action='store_true');args=parser.parse_args()
    baseline=read_gzip('baseline.json.gz');structure=read_gzip('structure.json.gz')
    out=[];bad=[];audit=[]
    for q,info in zip(baseline,structure):
        assert q['id']==info['id']
        e=rewrite(q,info);new={**q,'e':e};out.append(new)
        errors=duplicate_sentences(e)
        if errors:bad.append({'id':q['id'],'duplicates':errors,'e':e})
        audit.append({'id':q['id'],'had_duplicate':bool(duplicate_sentences(q['e'])),'before_chars':len(q['e']),'after_chars':len(e)})
    (HERE/'draft.json').write_text(json.dumps(out,ensure_ascii=False,indent=1)+'\n')
    (HERE/'remaining-duplicates.json').write_text(json.dumps(bad,ensure_ascii=False,indent=2)+'\n')
    print('drafted',len(out),'duplicate before',sum(a['had_duplicate'] for a in audit),'after',len(bad))
    if args.apply:
        assert not bad
        path=APP/'public/data/grammar.json';current=json.loads(path.read_text());assert current==baseline or current==out
        for q,new in zip(baseline,out):
            e=new['e'];parts=e.split('\n\n');assert len(parts)==3 and all(parts) and '\n' not in ''.join(parts) and '\r' not in e
            assert e.startswith('Đáp án đúng: '+quote(q['o'][q['a']])+'.')
            assert all(quote(o) in parts[1] for o in q['o']);assert 'Giải thích:' in parts[0] and parts[1].startswith('Phân tích từng lựa chọn:') and parts[2].startswith('Dịch:')
            assert not re.search(r'Đáp án\s+[A-D]\b',e,re.I)
        (HERE/'progress.json').write_text(json.dumps({'total':len(out),'updated':len(out),'before_duplicate':sum(a['had_duplicate'] for a in audit),'after_duplicate':0,'items':audit},ensure_ascii=False,indent=2)+'\n')
        tmp=path.with_suffix('.dot43.tmp');tmp.write_text(json.dumps(out,ensure_ascii=False,indent=1)+'\n');tmp.replace(path)

if __name__=='__main__':main()
