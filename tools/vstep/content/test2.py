from lib import q, clip, passage

TITLE = "Đề luyện số 2"

PART1 = [
    clip("Announcement 1", """
M: Good morning, students. The maths class that was due to take place in Room two hundred and four this morning has been moved to Room three hundred and ten, on the third floor. This is because the air conditioner in two hundred and four is being repaired. The class will still start at nine. Mrs. Hoa asks you to bring your calculators, as there will be a short quiz.
""", [q("Why has the maths class been moved?", "Some equipment is being repaired", "The teacher is running late", "A quiz is taking place in the room", "The class is too large",
        "Phòng cũ đang sửa máy lạnh: “the air conditioner … is being repaired”.")]),
    clip("Announcement 2", """
W: This is a safety announcement for passengers on the lower deck. The ferry will arrive at the island in about ten minutes. Please do not go down to your vehicles until the boat has stopped completely and a member of the crew has opened the doors. When you drive off, keep your speed below ten kilometres an hour, and watch out for people walking with luggage.
""", [q("When may passengers go to their vehicles?", "After the boat stops and the doors are opened", "Ten minutes before arrival", "As soon as the island can be seen from the lower deck", "After people with luggage have left",
        "Phải đợi thuyền dừng hẳn và nhân viên mở cửa.")]),
    clip("Announcement 3", """
M: Hello, and welcome to Sunshine Cooking School. In today's class we'll be making fresh spring rolls. Before we start, please tell me if you cannot eat seafood, because the recipe uses shrimp, and we can offer you tofu instead. Aprons are hanging behind the door. You may take the recipe cards home, but please leave the knives on the tables when you go.
""", [q("Why should some people speak to the teacher?", "They cannot eat one of the ingredients", "They have not brought an apron", "They would like to take one of the knives home", "They need a printed recipe",
        "Ai không ăn được hải sản thì báo để đổi sang đậu phụ.")]),
    clip("Announcement 4", """
W: Attention, residents of Block C. The water supply will be turned off this Wednesday from nine in the morning until around two in the afternoon while the main tank is cleaned. We advise you to store enough water for cooking and washing the night before. When the supply returns, the water may look cloudy for a few minutes. Simply let the tap run until it is clear.
""", [q("What are residents advised to do on Tuesday night?", "Store some water", "Clean their own tanks", "Let the taps run", "Turn off the main supply",
        "Cắt nước thứ Tư, nên trữ nước “the night before” (tối thứ Ba).")]),
    clip("Announcement 5", """
M: Good evening, ladies and gentlemen. Tonight's performance will begin in five minutes. It lasts about two hours, with one interval of twenty minutes. Drinks bought at the bar may not be taken into the hall, but bottled water is permitted. Please switch your phones off rather than leaving them on silent, as the light from the screens disturbs both the audience and the performers.
""", [q("Why are people asked to switch off their phones?", "The light from the screens is disturbing", "The sound affects the microphones", "Photography is not permitted", "The signal interferes with the stage lights",
        "Ánh sáng màn hình làm phiền khán giả và diễn viên.")]),
    clip("Announcement 6", """
W: Thank you for joining our volunteer day. Those of you wearing green badges will be planting young trees along the canal, and those with yellow badges will be painting the fence at the primary school. Gloves and tools are provided, but you should bring your own hat. We'll all meet back here at half past eleven for lunch, which the local women's group has kindly prepared.
""", [q("What should volunteers bring with them?", "A hat", "Gloves", "Lunch", "Paint brushes",
        "Găng tay và dụng cụ được phát; riêng mũ phải tự mang.")]),
    clip("Announcement 7", """
M: This is a reminder from the university housing office. Applications for rooms next semester must be submitted online by Friday the fifteenth. Students who already live in the dormitory also need to apply; your place is not kept automatically. Priority is given to first-year students and to those whose homes are more than one hundred kilometres from the campus. Results will be sent by email at the end of the month.
""", [q("What is true about students already living in the dormitory?", "They have to apply again", "They automatically keep their rooms", "They are given first priority", "They must apply in person",
        "“Your place is not kept automatically” – phải đăng ký lại.")]),
    clip("Announcement 8", """
W: Good afternoon. Our train to Da Nang is running approximately thirty-five minutes late because of flooding on the line further south. We apologise for the delay. Passengers who were planning to take the four o'clock bus to Hoi An should speak to our staff in the second carriage, who will arrange places on a later service at no extra charge.
""", [q("Who should speak to the staff?", "People who will miss a particular bus", "Passengers who want a refund", "Anyone travelling in the second carriage", "People who have lost their luggage",
        "Khách định đi chuyến xe 4 giờ đến Hội An cần gặp nhân viên để đổi chuyến.")]),
]

PART2 = [
    clip("Conversation 1: Choosing a course", """
W: Minh, have you chosen your optional course for next term?
M: Not yet. I'm between Marketing and Data Analysis. The registration closes on Wednesday, so I have to decide soon.
W: I took Data Analysis last year. What's holding you back?
M: I've heard it's really mathematical, and maths has never been my strong point.
W: It's less frightening than people say. You learn to use software that does the calculations. What matters is understanding which method to choose and what the results mean.
M: And how was it assessed?
W: There's no final exam. You do two small assignments and then a group project with real information from a local company. Ours was a supermarket. We studied which products people bought together.
M: That sounds useful. Marketing has a three-hour written exam.
W: Then there's your answer, unless you love exams.
M: I certainly don't. My only worry is the timetable. Data Analysis is on Saturday mornings, and I coach a children's football team at ten.
W: Hmm. Last year there were two groups. Have you checked whether there's a weekday one?
M: I only saw the Saturday class online.
W: Go to the faculty office and ask. They sometimes open a second group if enough students want it. I think they need at least twenty.
M: I know four or five people who'd prefer a weekday.
W: Get their names on a list and take it with you. It will look more convincing.
M: Good idea. Did you use any particular textbook?
W: The teacher put everything online, but I borrowed an introduction to statistics from the library to read before the course began. I'd recommend doing that.
M: Could you send me the title?
W: I'll find it tonight.
M: Thanks. I'll try the office tomorrow morning, before my first class.
""", [
        q("Why is the man unsure about Data Analysis?", "He is not confident at mathematics", "He has heard the teacher is strict", "It has a long final examination", "He cannot use a computer well",
          "Minh nghe nói môn rất nặng toán, mà toán không phải thế mạnh của anh."),
        q("How was the course assessed last year?", "Through assignments and a group project", "By a three-hour written exam", "By a spoken test with a manager from a local company", "Through weekly quizzes only",
          "Không thi cuối kỳ; hai bài tập nhỏ và một dự án nhóm."),
        q("What problem does the man have with the Saturday class?", "It clashes with his coaching", "It is held far from his home", "It already has too many students", "It is at the same time as Marketing",
          "Anh huấn luyện đội bóng thiếu nhi lúc 10 giờ sáng thứ Bảy."),
        q("What does the woman advise him to take to the faculty office?", "A list of interested students", "His football timetable", "A library book on statistics", "A letter from the company",
          "Cô khuyên ghi tên những người muốn học ngày thường và mang theo danh sách."),
    ]),
    clip("Conversation 2: A problem with a delivery", """
M: Good afternoon, HomeStyle Furniture, customer service. Daniel speaking.
W: Hello. My name is Mai Tran. I ordered a desk and a bookcase from your website, and they arrived this morning.
M: I hope nothing's wrong.
W: I'm afraid something is. The bookcase is fine, but the top of the desk has a long scratch across it.
M: I'm very sorry to hear that. Could you give me the order number?
W: It's H M five seven two nine.
M: Thank you. I can see it here. Did you notice the damage when the driver was still with you?
W: No. The boxes were sealed, and he was in a hurry. I opened them about an hour later.
M: That's all right. You have forty-eight hours to report damage. Could you send us two photographs, one of the scratch and one of the label on the box?
W: I can do that. What happens then?
M: We can offer you a new desktop, a complete new desk, or a discount of thirty per cent if you prefer to keep it.
W: The legs are perfectly good, and I've already put them together. A new top would be enough.
M: Certainly. We have them in stock in white, but the oak colour you ordered won't arrive until next week.
W: I'd rather wait for the oak. It has to match the bookcase.
M: Of course. It should reach you on Thursday the twelfth. Will someone be at home?
W: I work until five. Could it come in the evening?
M: We can deliver between six and eight. There's no charge for that.
W: And the damaged top?
M: The driver will collect it at the same time. Please keep it in the original box if you can.
W: All right. I'll send the photographs in a few minutes.
""", [
        q("What is wrong with the order?", "Part of the desk is damaged", "The bookcase has not arrived", "The desk is the wrong colour", "Some screws are missing",
          "Mặt bàn có một vết xước dài; tủ sách không sao."),
        q("What does the man ask the woman to send?", "Two photographs", "The delivery receipt", "The damaged desk top", "A written complaint",
          "Ảnh vết xước và ảnh nhãn trên thùng."),
        q("Which solution does the woman choose?", "Receiving a new top for the desk", "Returning the whole desk", "Keeping the desk with a discount", "Accepting a white desk top",
          "“A new top would be enough.” Cô chờ màu gỗ sồi để hợp với tủ."),
        q("When will the delivery be made?", "On the evening of the twelfth", "On the morning of the twelfth", "Within forty-eight hours", "Later this afternoon",
          "Thứ Năm ngày 12, khung 6–8 giờ tối."),
    ]),
    clip("Conversation 3: Planning a family trip", """
W: Dad, have you looked at the holiday information I sent you?
M: The mountains or the coast? I did. I assumed you'd want the beach, as usual.
W: Actually, I'd prefer Da Lat this time. It'll be extremely hot at the coast in June, and Grandma doesn't cope well with heat.
M: That's thoughtful. But the road to Da Lat has a lot of bends. She gets carsick.
W: We could fly. It's much quicker than going by road.
M: That's true, under two hours from here. What would the tickets cost for five people?
W: If we go from Tuesday to Friday instead of at the weekend, they're about a third cheaper.
M: I can take those days off, but what about your mother? She has a big meeting that week.
W: I asked her. The meeting is on the Monday, so she's free after that.
M: You have been organised. Where would we stay?
W: I found two places. One is a hotel in the centre, near the night market. The other is a small house with a garden, twenty minutes outside town.
M: I like the idea of a garden.
W: So did I, until I read the reviews. There are no shops nearby, and there are steep steps up to the door.
M: Steps are no good for Grandma's knees. Let's take the hotel.
W: It's a bit noisy in the evenings, people say, but we can ask for a room at the back.
M: Fine. Have you booked anything?
W: Not yet. I wanted to check with you first.
M: Book the flights tonight, then, and I'll phone the hotel tomorrow. I like to speak to a person.
""", [
        q("Why does the daughter prefer the mountains this year?", "Her grandmother dislikes hot weather", "She is bored with swimming", "The road there is easier", "All the hotels along the coast are already full",
          "Biển tháng Sáu rất nóng, bà không chịu được nóng."),
        q("Why do they plan to travel from Tuesday to Friday?", "Flights are cheaper then", "The night market opens then", "The father works at weekends", "The hotel is closed at weekends",
          "Bay giữa tuần rẻ hơn khoảng một phần ba."),
        q("Why do they decide against the house with a garden?", "It would be difficult for the grandmother", "It is too expensive for five people", "It is far too noisy for the family in the evenings", "It is next to the night market",
          "Có bậc thang dốc, không tốt cho đầu gối của bà."),
        q("What will the father do tomorrow?", "Telephone the hotel", "Book the flights", "Ask for days off", "Read the reviews",
          "“Book the flights tonight… and I'll phone the hotel tomorrow.”"),
    ]),
]

PART3 = [
    clip("Talk 1: The science of sleep", """
M: In today's lecture I want to persuade you that sleep is not wasted time. During the night your brain moves through a series of stages, and it repeats the cycle roughly every ninety minutes. Some stages are light. Some are deep, with large slow waves of electrical activity. And there is the stage with rapid eye movement, or REM, when most vivid dreaming takes place. Deep sleep is concentrated in the first half of the night, while REM periods grow longer towards morning.
M: Why does that matter? Because if you cut your night short by two hours, you do not lose a quarter of everything equally. You lose a much larger share of your REM sleep.
M: Sleep has many functions. One that interests me particularly is memory. Experiments suggest that, during sleep, the brain replays some of what it learned during the day and links it with older knowledge. Students who sleep after studying usually remember more than those who stay awake for the same number of hours.
M: What can you do to sleep better? The most powerful habit is also the least exciting one, which is getting up at the same time every day, including weekends. Your body has an internal clock, and light is the main signal that sets it. Morning daylight helps. Bright screens late at night can delay it, although I suspect what you are doing on the screen often matters as much as the light itself. An exciting game or an argument on social media will keep anyone awake. Caffeine is another problem, since half of it may still be in your body five or six hours later.
M: Finally, if you cannot sleep, don't lie there fighting for it. Get up, do something quiet in dim light, and go back to bed when you feel sleepy.
""", [
        q("What is the speaker's main aim?", "To show that sleep is valuable and explain how to improve it", "To describe what different dreams mean", "To warn students against using computers", "To compare the sleeping patterns of human beings with those of other animals",
          "Bài giảng muốn thuyết phục rằng ngủ không phí thời gian, rồi đưa lời khuyên."),
        q("What happens if a night's sleep is shortened by two hours?", "A large part of REM sleep is lost", "Every stage is reduced equally", "Deep sleep disappears completely", "The sleep cycle becomes longer",
          "Giai đoạn REM dài dần về sáng nên cắt 2 giờ cuối mất phần lớn REM."),
        q("How does sleep help memory, according to experiments?", "The brain replays and connects new information", "The brain clears away almost everything it learned during the day", "Dreams repeat lessons word for word", "Sleeping makes reading faster",
          "Não phát lại điều đã học và liên kết với kiến thức cũ."),
        q("Which habit does the speaker consider most powerful?", "Getting up at a regular time", "Sleeping longer at weekends", "Avoiding all screens", "Exercising late at night",
          "Dậy cùng giờ mỗi ngày, kể cả cuối tuần."),
        q("What should people do if they cannot fall asleep?", "Get up and do something calm", "Stay in bed and try harder", "Drink something with caffeine", "Turn on a bright light",
          "Đừng nằm cố; dậy làm việc nhẹ nhàng dưới ánh sáng mờ."),
    ]),
    clip("Talk 2: Craft villages and tourism", """
W: My talk this afternoon is about traditional craft villages and what tourism does to them. Vietnam has a great many villages that specialise in one product: pottery, silk, conical hats, incense and so on. For centuries these goods were made because people needed them. Today, factory products are cheaper, and many families have given up the craft.
W: Tourism appears to offer a rescue. Visitors arrive, watch the work, try it themselves and buy something to take home. In the best cases, this brings money, and it gives young people a reason to learn from their grandparents.
W: But I want you to look more carefully. In one common pattern, demand shifts towards small, cheap souvenirs that fit into a suitcase. A potter who could make a large water jar begins to produce hundreds of identical little cups. The income may rise while the most difficult skills disappear. In another pattern, the profits go mainly to tour companies and shop owners on the main road, not to the households doing the work.
W: What helps? First, workshops where visitors pay for the experience, not only for the object. A two-hour lesson can earn more than dozens of souvenirs. Second, designers working with artisans, to create things people will actually use in a modern home. Third, clear labels that tell buyers who made an item, so that imported copies cannot easily pretend to be local.
W: I don't believe the aim should be to keep a village exactly as it was a hundred years ago. Crafts have always changed. The question is whether the people who practise them have some control over how they change, and can make a decent living. For next week, please visit one craft business and interview a worker, not the owner of the shop.
""", [
        q("Why have many families stopped practising their crafts?", "Factory goods cost less", "Tourists interrupt their work", "Raw materials have run out", "The government has banned them",
          "“Factory products are cheaper.”"),
        q("What problem can small souvenirs cause?", "Complex skills may be lost", "Family incomes always fall", "Visitors stop buying them", "Factories copy large jars",
          "Thu nhập có thể tăng nhưng kỹ năng khó nhất mai một."),
        q("Who often receives most of the profit in the second pattern?", "Tour firms and shop owners", "Households making the goods", "Local schools", "Young apprentices",
          "Lợi nhuận chủ yếu vào công ty tour và chủ cửa hàng mặt đường."),
        q("Which solution does the speaker propose?", "Charging visitors for practical lessons", "Making only traditional water jars", "Limiting the number of tourists", "Selling goods only abroad",
          "Mở lớp trải nghiệm, khách trả tiền cho trải nghiệm."),
        q("What is the speaker's view of change in crafts?", "It is acceptable if craftspeople have some control over it", "Any change to a traditional craft should be completely prevented", "It is only caused by tourism", "It always improves quality",
          "Nghề luôn thay đổi; điều quan trọng là người làm nghề có quyền quyết định và sống được."),
    ]),
    clip("Talk 3: Plastic in the ocean", """
M: Most of you have seen photographs of floating rubbish in the sea, so you may imagine a kind of island of plastic that ships could simply collect. The reality is less dramatic and much more difficult.
M: In the areas where currents gather waste, much of the material consists of tiny pieces spread through the water. These are called microplastics, usually defined as fragments smaller than five millimetres. Some are produced that small. Many others are created when sunlight and waves break up larger objects.
M: Where does it come from? A large proportion starts on land. Rubbish that is not collected is washed into drains, then rivers, then the sea. Fishing equipment is another important source. Lost nets can go on trapping animals for years.
M: The effects on wildlife are well documented for larger items. Turtles mistake bags for jellyfish, and sea birds feed pieces of plastic to their young. For microplastics, the picture is less clear. They have been found in many sea creatures, including ones that people eat, but scientists are still studying how much harm they do to human health. I would ask you to be careful here. Not knowing is different from knowing that something is safe.
M: What about solutions? Cleaning machines at river mouths can catch waste before it spreads, which is far more efficient than searching the open ocean. But that only treats the last step. Better collection systems in towns, products designed to be reused, and ways of returning old fishing gear would act much earlier. Individual choices help, yet they work best when the system makes the right choice the easy one. A shop that charges for bags changes more behaviour than a poster asking people to care.
""", [
        q("What misunderstanding does the speaker correct?", "That ocean plastic forms a solid island that can easily be collected", "That plastic never reaches the ocean", "That only ships produce ocean waste", "That most microplastics are much larger than ordinary shopping bags",
          "Không phải “hòn đảo” rác; phần lớn là mảnh nhỏ phân tán."),
        q("How are many microplastics formed?", "Sunlight and waves break up bigger items", "Sea animals cut up plastic bags", "Cleaning machines crush rubbish", "Cold water makes plastic crack",
          "Ánh nắng và sóng làm vỡ vật lớn."),
        q("What does the speaker say about microplastics and human health?", "The effects are still being studied", "They have been proved harmless", "They cause serious disease in everyone", "They are never found in food",
          "Chưa biết rõ; không biết khác với biết là an toàn."),
        q("Why does the speaker favour machines at river mouths over the open ocean?", "They catch waste more efficiently", "They are cheaper to build than bins", "They stop fishing nets being lost", "They remove all microplastics",
          "Chặn rác trước khi phát tán hiệu quả hơn nhiều."),
        q("Why does the speaker mention a shop that charges for bags?", "To show that systems can change behaviour effectively", "To complain about rising prices", "To show that posters are very successful", "To argue that individual people can do nothing at all to help",
          "Hệ thống khiến lựa chọn đúng trở nên dễ thì hiệu quả hơn áp phích."),
    ]),
]

READING = [
    passage("The Return of the Night Market", "B1", """
In many Asian cities, the most interesting part of the day begins after sunset. Streets that carried traffic a few hours earlier fill with folding tables, strings of light bulbs and the smell of grilled food. Night markets are hardly new. Traders have long taken advantage of the cool evening air, when farm workers and office staff are free to shop. What is new is the attention that city governments now pay to them.

A generation ago, some officials regarded street selling as untidy and old-fashioned. Sellers were moved on by the police, and modern shopping centres were presented as the future. The centres were indeed built, and many are popular. Yet they did not remove the wish to stroll in the open air, eat something cheap and look at small things nobody really needs.

For sellers, a night market offers an unusually easy way into business. Renting a shop requires a deposit, decoration and a long contract. A stall may require only a table and a modest daily fee. A student can test whether people will buy her home-made candles, and give up without serious loss if they will not. A woman who works in a factory during the day can add to her income in the evening. Some well-known food businesses started in exactly this way. For shoppers, the attraction is partly the price and partly the freedom to wander, taste a little of several things and meet friends without booking a table.

Success brings problems of its own, however. People living nearby complain about noise, rubbish and motorbikes parked across their doorways. Food prepared without running water can make customers ill. And when a market becomes famous, fees often rise. The original sellers may be replaced by traders who can pay more, many of them offering the same factory-made toys and phone cases that can be found anywhere. Visitors notice this, and some stop coming.

The better-managed markets try to prevent these difficulties instead of reacting to them. Organisers agree closing times with local residents and provide water points, toilets and bins. Sellers receive simple training in food safety. A number of places are reserved, at a lower fee, for local producers and new businesses, so that the market keeps its character. Some streets are closed to vehicles only at weekends, which limits the disturbance. Some cities also publish a simple list of rules at the entrance, so that sellers and visitors know what is expected of them.

None of this guarantees success. A market planned entirely in an office, with identical stalls and no connection to the neighbourhood, may look neat and remain empty. The lively ones usually grew from habits that people already had. The wisest thing a city can do, it seems, is to give those habits room, set a few sensible rules and resist the temptation to control everything.
""", [
        q("What is the passage mainly about?", "Why night markets matter and how they can be managed well", "How to cook popular street food safely", "Why shopping centres have closed in Asia", "The history of police work in city streets",
          "Bài nói về giá trị của chợ đêm, vấn đề và cách quản lý."),
        q("Why have traders traditionally sold in the evening?", "It is cooler and customers are free", "Fees are not collected at night", "The police do not work then", "Farm goods arrive only after sunset",
          "Đoạn 1: không khí mát và người đi làm rảnh."),
        q("How did some officials view street selling in the past?", "As something untidy and out of date", "As an important tourist attraction", "As a good start for students", "As safer than shopping centres",
          "Đoạn 2: “untidy and old-fashioned”."),
        q("The word “modest” in paragraph 3 is closest in meaning to", "small", "fixed", "hidden", "late",
          "“a modest daily fee” – phí ngày nhỏ."),
        q("Why does the writer mention home-made candles?", "To show that new business ideas can be tested at little risk", "To name the best-selling product", "To show that students are poor sellers", "To explain why cheap factory-made goods have become so popular",
          "Sinh viên có thể thử bán, không được thì bỏ mà không lỗ lớn."),
        q("Which problem is NOT mentioned in paragraph 4?", "Theft from stalls", "Noise", "Parked motorbikes", "Unsafe food",
          "Đoạn 4 không nhắc trộm cắp."),
        q("The word “this” in “Visitors notice this” refers to", "traders selling the same goods found everywhere", "residents complaining about noise", "fees becoming lower", "food being prepared without water",
          "Người bán cũ bị thay bằng hàng công nghiệp giống nhau."),
        q("How do some markets keep their character?", "By reserving cheaper places for local and new sellers", "By using identical stalls", "By raising fees every year", "By allowing only foreign tourists to visit the stalls",
          "Đoạn 5: dành một số chỗ phí thấp cho nhà sản xuất địa phương."),
        q("According to the last paragraph, lively markets usually", "develop from people's existing habits", "are designed completely by officials", "have no rules at all", "are located inside buildings",
          "“The lively ones usually grew from habits that people already had.”"),
        q("With which statement would the writer most likely agree?", "Some rules are needed, but too much control is harmful", "Cities should leave markets completely alone", "Night markets will soon replace shopping centres", "Residents' complaints should be ignored",
          "Câu cuối: vài quy tắc hợp lý và đừng kiểm soát mọi thứ."),
    ]),
    passage("Does Music Help You Study?", "B2", """
Walk through any university library and you will see rows of students wearing earphones. Many are convinced that music helps them to concentrate. Others find the idea absurd and cannot understand how anyone reads a textbook while a singer is describing a broken heart. The research suggests that both camps are partly right, because the answer depends on what is being played, what is being done and who is doing it.

One point appears fairly consistently. Music with words tends to interfere with tasks that involve language, such as reading for understanding or writing an essay. In several experiments, participants recalled fewer details from a text when popular songs were playing than when the room was quiet or the music had no singing. The brain cannot easily ignore speech, and the lyrics compete with the sentences on the page. This happens even when listeners report that they have stopped noticing the songs. People are, it turns out, rather poor judges of what distracts them.

For work that is repetitive and requires little thought, the picture is different. Entering data or colouring a diagram can become so dull that attention wanders. Here, a lively tune may raise energy and mood, and the person stays with the task longer. Workers in factories and kitchens have long known this, and many of them sing or keep a radio on during tiring shifts. The benefit comes less from any special property of the music than from the fact that the listener enjoys it and feels more alert.

Readers may have heard of the so-called Mozart effect. In 1993, researchers reported that students performed better on a test of spatial reasoning shortly after listening to a Mozart sonata. The finding was modest and short-lived, but it was soon transformed by the popular press into the claim that classical music makes babies cleverer, something the study had never examined. Later work indicated that other stimulating experiences could produce a similar temporary gain.

Individual differences matter as well. Some studies find that introverts, who tend to be more easily aroused, suffer more from background noise than extroverts do, although the results are not uniform. Musicians may also respond differently, since they are inclined to analyse what they hear.

There is one further use of music that deserves mention. In a noisy café or a shared room, instrumental music can cover conversations that would be far more distracting. In such a case the comparison is not between music and silence, which is unavailable, but between music and chatter.

What should a sensible student conclude? Rather than trusting a general rule, try a small experiment. Read two similar chapters, one with your usual playlist and one without, then close the book and write down what you remember. The result may not be the one you expected. If silence wins, the music need not be abandoned; it can simply be saved for the washing up.
""", [
        q("What is the main idea of the passage?", "The effect of music depends on the task, the music and the person", "Classical music makes students more intelligent", "Students should never listen to any kind of music while they are studying or working", "Silence is always impossible in modern life",
          "Đoạn 1 nêu luận điểm: phụ thuộc nhạc gì, việc gì, ai nghe."),
        q("The phrase “both camps” in paragraph 1 refers to", "students who like studying with music and those who do not", "libraries and cafés", "singers and listeners", "researchers and teachers",
          "Hai phe: tin nhạc giúp tập trung và thấy điều đó vô lý."),
        q("Why do songs with words disturb reading?", "The lyrics compete with the text for the same kind of processing", "Songs are nearly always played louder than music without any singing", "Readers begin to sing along", "They make listeners feel sad",
          "Não khó bỏ qua lời nói; lời hát cạnh tranh với câu chữ."),
        q("What does the writer say about people's judgement of distraction?", "It is often unreliable", "It improves with age", "It is more accurate than tests", "It depends on classical training",
          "“People are… rather poor judges of what distracts them.”"),
        q("When is music likely to be helpful?", "During dull, repetitive work", "While writing an essay", "While learning a new language from a book", "During an examination",
          "Đoạn 3: việc lặp lại, ít phải nghĩ."),
        q("What does the writer say about the 1993 study?", "Its results were exaggerated by the press", "It proved that babies benefit from Mozart", "It found a permanent gain in intelligence", "It tested students' reading ability",
          "Báo chí biến một kết quả nhỏ, ngắn hạn thành tuyên bố về trẻ sơ sinh."),
        q("The word “uniform” in paragraph 5 is closest in meaning to", "consistent", "formal", "surprising", "important",
          "“the results are not uniform” – không đồng nhất."),
        q("In a noisy café, instrumental music may be useful because it", "hides more distracting sounds", "is better than complete silence", "encourages people to stop talking", "improves the flavour of coffee",
          "Nó che tiếng trò chuyện."),
        q("What does the writer recommend?", "Testing for yourself what works", "Following the advice of musicians", "Listening to Mozart before exams", "Using the same playlist every day",
          "Đoạn cuối: làm thí nghiệm nhỏ với hai chương."),
        q("The tone of the final sentence is best described as", "light and humorous", "angry", "deeply worried", "formal and official",
          "“để dành nhạc cho lúc rửa bát” – giọng nhẹ nhàng, hài hước."),
    ]),
    passage("Bringing Back Vanished Animals", "B2", """
The idea of reviving extinct species once belonged firmly to fiction. Advances in genetics have moved it, if not into reality, at least into serious discussion. Teams of researchers have announced projects aimed at animals such as the woolly mammoth and the thylacine, a striped marsupial from Tasmania whose last known individual died in 1936.

The expression "de-extinction" is somewhat misleading. Ancient genetic material is normally broken into countless small fragments, and no living cell survives from an animal that disappeared thousands of years ago. What scientists can attempt is to compare those fragments with the genome of a close living relative and then alter the relative's genes. In the case of the mammoth, the relative is the Asian elephant. The result, if it ever exists, would not be a mammoth in the strict sense. It would be an elephant modified to have certain mammoth features, such as thick hair and a layer of fat against the cold. Even reaching that stage would mean solving many technical problems, from editing a large number of genes accurately to keeping an embryo healthy for almost two years.

Advocates argue that such animals could do useful work. Large grazing animals once shaped northern landscapes by knocking down young trees and trampling snow. Some researchers propose that restoring them might help to keep the frozen ground beneath from thawing, although this has not been demonstrated at any meaningful scale. They also point out that the techniques developed along the way could help endangered species, for example by restoring lost genetic variety to very small populations.

Critics are unconvinced. Producing a single calf would probably require many attempts and involve surrogate mothers from a species that is itself under threat. An elephant is a highly social creature that learns from its family; who would teach the newcomer how to behave? There is also the matter of habitat. An animal that died out partly because of human activity may return to a world that has even less room for it.

The most persistent objection concerns priorities. Conservation budgets are limited, and thousands of living species are in danger now. Money spent on a spectacular revival might have protected wetlands or forests that shelter many of them. Supporters reply that their funding often comes from private investors who would not otherwise give to conservation. That may be so, but attention is limited too. If the public comes to believe that extinction can be reversed, the urgency of preventing it could fade.

This, to my mind, is the real risk. The science itself may teach us a great deal, and there is no good reason to forbid it. It would be a serious error, however, to treat a genetic copy as a replacement for what was lost. A species is more than a set of genes. It is a history of behaviour and relationships within a particular place, and no laboratory can yet reconstruct that.
""", [
        q("What is the best title for the passage?", "De-extinction: promise and limits", "How the last thylacine died", "Elephants as a threatened species", "The discovery of the woolly mammoth",
          "Bài trình bày cả triển vọng lẫn hạn chế của hồi sinh loài."),
        q("Why is the term “de-extinction” misleading?", "The animal produced would not be an exact copy of the extinct one", "No animal that died out long ago has left behind any genetic material at all", "Scientists are only interested in living species", "The research is still entirely fiction",
          "Chỉ là voi được chỉnh gen mang vài đặc điểm voi ma mút."),
        q("The word “fragments” in paragraph 2 means", "small broken pieces", "complete copies", "living cells", "family members",
          "DNA cổ bị vỡ thành nhiều mảnh nhỏ."),
        q("According to advocates, large grazing animals might", "help prevent frozen ground from melting", "greatly increase the number of young trees growing there", "replace farm animals in the north", "clean polluted snow",
          "Đoạn 3: giữ lớp đất đóng băng không tan (chưa được chứng minh)."),
        q("What additional benefit do advocates mention?", "The methods could assist species that are still alive", "The new animals could be sold to zoos to pay for further research", "Elephants would become less social", "Habitats would grow automatically",
          "Kỹ thuật giúp khôi phục đa dạng gen cho quần thể nhỏ."),
        q("Which concern is raised about a newly created calf?", "It might have no family to learn from", "It would grow too quickly", "It could not eat modern plants", "It would be unable to have thick hair",
          "Voi học từ gia đình; ai sẽ dạy con mới?"),
        q("The word “them” in paragraph 5 (“shelter many of them”) refers to", "living species in danger", "conservation budgets", "private investors", "extinct animals",
          "“thousands of living species are in danger… shelter many of them”."),
        q("How do supporters answer the objection about money?", "Their funds often come from people who would not otherwise support conservation", "Governments have unlimited budgets", "Wetlands do not need protection", "Revival projects cost almost nothing",
          "Đoạn 5: tiền từ nhà đầu tư tư nhân."),
        q("What does the writer see as the real risk?", "People may care less about preventing extinction", "Laboratories may accidentally produce animals that are dangerous to people", "Research into genetics will be banned", "Private investors will lose money",
          "Công chúng tin có thể đảo ngược tuyệt chủng thì sẽ bớt cấp bách."),
        q("What can be inferred about the writer's view of the research?", "It may continue, but its results should not be treated as true replacements", "It should be stopped immediately", "It has already solved the problem of extinction", "It deserves to receive much more money than the protection of natural habitats does",
          "Không có lý do cấm, nhưng bản sao gen không thay thế được loài đã mất."),
    ]),
    passage("The Illusion of the Average User", "C1", """
In the middle of the twentieth century, the United States Air Force faced an uncomfortable puzzle. Its cockpits had been designed around the measurements of a typical pilot, yet accidents were frequent and many pilots seemed unable to control their aircraft comfortably. A young researcher, Gilbert Daniels, measured more than four thousand airmen and asked how many of them were close to average on ten dimensions relevant to cockpit design. The answer was none. A pilot with average height might have short arms, a long torso or large hands. The average pilot, around whom everything had been built, was a statistical creature with no body at all. Engineers had assumed that a design suited to the middle would be good enough for almost everyone. In fact, it was fully suitable for almost no one.

The response was to insist on adjustable equipment: seats that moved, straps that could be tightened and pedals that could be repositioned. Such features are now so ordinary that it is easy to forget that someone had to argue for them.

The lesson extends well beyond aviation, although it has been learned unevenly. An average is a perfectly respectable tool for describing a population. It becomes treacherous when it is mistaken for a description of any member of it. A dose suited to the typical patient may be excessive for one person and ineffective for another. A lesson pitched at the middle of a class can bore some pupils and lose others, while the teacher, consulting the mean score, concludes that the pace is about right.

Digital technology is sometimes presented as the cure. Software can now collect enormous quantities of information about individual behaviour and adjust what each of us sees. The promise of personalisation is real, but it deserves scrutiny. Many systems do not discover who a person is; they estimate what people with a similar record have done, which is to replace one average with a thousand smaller ones. Moreover, a system that learns from our past choices may gradually narrow our future ones, offering the reader more of what he has already read and the learner more of what she can already do.

Adjustability differs from automatic personalisation in an important respect. An adjustable seat leaves the decision with the person sitting in it, who knows where it pinches. A system that silently reshapes itself takes that decision away, and its errors may pass unnoticed. Designers would therefore do well to ask not only whether a product fits its users but also who is able to change the fit.

None of this means that standards are undesirable. A world in which every plug and socket were unique would be intolerable. The art lies in deciding what should be common, so that things work together, and what should bend, so that people need not. That decision cannot be read off a graph. It requires attention to those at the edges of the distribution, who are often the first to reveal a flaw that everyone else has merely learned to endure.
""", [
        q("What is the main argument of the passage?", "Design should allow for individual differences instead of relying on an average", "Averages should never be used in scientific research", "Modern digital personalisation has now completely solved the problem of human variation", "Aircraft design is more important than education",
          "Bài phê phán việc thiết kế theo “người trung bình” và đề cao khả năng điều chỉnh."),
        q("What did Daniels discover?", "No airman was average on all ten measurements", "Most pilots were shorter than expected", "Accidents were caused mainly by poor training", "The cockpits had never been based on measurements",
          "“The answer was none.”"),
        q("The writer describes the average pilot as “a statistical creature with no body” to mean that", "he existed only as a set of calculated figures", "he had died in an accident", "pilots were too thin for their seats", "the statistics about individual pilots were deliberately kept secret",
          "Người trung bình chỉ tồn tại trên số liệu."),
        q("The word “treacherous” in paragraph 3 is closest in meaning to", "dangerously misleading", "widely respected", "very complicated", "rarely used",
          "Trung bình trở nên “nguy hiểm, đánh lừa” khi coi là mô tả cá nhân."),
        q("Why does the writer mention a lesson pitched at the middle of a class?", "To show that an average can hide the needs of individuals", "To praise teachers who use mean scores", "To argue for smaller schools", "To show that the brightest pupils in any class are usually the bored ones",
          "Giáo viên nhìn điểm trung bình tưởng tốc độ ổn, trong khi nhiều em bị bỏ lại."),
        q("What criticism does the writer make of many personalisation systems?", "They base predictions on groups of similar people", "They collect too little information", "They treat every single user in exactly the same way", "They cannot adjust what people see",
          "Chúng thay một trung bình bằng nghìn trung bình nhỏ."),
        q("What is meant by systems that “narrow our future” choices?", "They tend to offer more of what people already know", "They make products more expensive", "They stop people reading altogether", "They reduce the size of screens",
          "Đưa thêm cái đã đọc, đã làm được."),
        q("According to the writer, the advantage of an adjustable seat is that", "the user controls how it fits", "it changes without being noticed", "it is cheaper to manufacture", "it suits the average person best",
          "Quyền quyết định nằm ở người ngồi."),
        q("Why does the writer mention plugs and sockets?", "To show that some common standards are necessary", "To give an example of poor design", "To show that electricity is dangerous", "To argue that every object people use ought to be fully adjustable",
          "Nếu mỗi ổ cắm một kiểu thì không chịu nổi."),
        q("It can be inferred that people “at the edges of the distribution” are valuable because they", "often expose weaknesses in a design early", "usually design better products", "are easier to measure", "never complain about discomfort",
          "Câu cuối: họ thường là người đầu tiên làm lộ lỗi."),
    ]),
]

WRITING = {
    "task1": {
        "prompt": "You recently attended an English course at a language centre. The manager has sent you the following email.\n\n“Thank you for studying with us. We would be grateful for your opinion. What did you enjoy about the course? Was there anything you were not satisfied with? What would you like us to offer in the future?”\n\nWrite an email to the manager, Ms. Brown, answering her questions.",
        "points": ["Nói điều bạn thích ở khoá học", "Nêu điểm chưa hài lòng, lịch sự", "Đề xuất khoá học/dịch vụ mới", "Giọng trang trọng"],
        "sample": "Dear Ms. Brown,\n\nThank you for your email. I am happy to share my opinion of the evening speaking course that I completed last month.\n\nI particularly enjoyed the small class size. With only twelve students, everyone had plenty of chances to speak, and our teacher corrected our pronunciation patiently. The topics, such as job interviews, were also very practical.\n\nHowever, I was slightly disappointed with the classroom. It was next to a busy road, so it was often difficult to hear the listening recordings. In addition, two lessons were cancelled and the replacement dates were announced very late.\n\nIn the future, I would like the centre to offer a writing course for people preparing for the VSTEP test, preferably at weekends. An online option would also be useful for those who live far away.\n\nI look forward to hearing from you.\n\nYours sincerely,\nNguyen Van Binh",
    },
    "task2": {
        "prompt": "More and more people are working or studying from home instead of going to an office or a classroom.\n\nWhat are the advantages and disadvantages of this trend? Use specific reasons and examples.",
        "points": ["Mở bài giới thiệu xu hướng", "Một đoạn ưu điểm có ví dụ", "Một đoạn nhược điểm có ví dụ", "Kết luận, có thể nêu quan điểm cân bằng"],
        "sample": "Thanks to fast internet connections, many people can now work or study without leaving their homes. This change brings considerable benefits, but it also creates problems that should not be ignored.\n\nThe most obvious advantage is the time saved. In a large city, a student may spend two hours a day travelling to and from university. At home, this time can be used for sleeping, exercising or reviewing lessons. Money is saved as well, since there is less need to pay for fuel or lunches outside. Moreover, flexible arrangements allow people to organise the day around their own needs. A young mother, for instance, can attend an online course while her baby is asleep and watch the recording later if she is interrupted.\n\nNevertheless, there are serious drawbacks. Human contact is greatly reduced. Short conversations in a corridor, which often lead to friendships or new ideas, rarely happen on a screen. Some people feel lonely after several weeks of seeing colleagues only in small windows. Concentration is another difficulty, because family members, household chores and mobile phones compete for attention. Not everyone has a quiet room or a reliable computer, so this way of learning can widen the gap between richer and poorer students.\n\nIn conclusion, studying and working from home can be convenient and economical, yet it may also lead to isolation and unequal opportunities. In my opinion, a combination of both forms is the most sensible choice, as it keeps the flexibility of home while preserving regular meetings with other people.",
    },
}

SPEAKING = {
    "part1": [
        {"topic": "Food", "qs": ["What is your favourite food?", "Do you often eat out? Why or why not?", "Can you cook? What would you like to learn to cook?"]},
        {"topic": "Transport", "qs": ["How do you usually get to work or school?", "What is the biggest traffic problem where you live?", "Would you like to use public transport more often?"]},
    ],
    "part1_sample": "My favourite food is pho, especially the beef version that my mother makes at weekends. I like it because the soup is light but full of flavour, and it is good at any time of day. I don't eat out very often, mainly because cooking at home is cheaper and I know exactly what goes into the dishes.",
    "part2": {
        "situation": "Your friend wants to improve his English speaking skills. He is considering three options: joining an English club, taking a course at a language centre, and practising with an online application. Which option would be best for him?",
        "options": ["Joining an English club", "Taking a course at a language centre", "Practising with an online application"],
        "sample": "I would recommend a course at a language centre. A trained teacher can notice mistakes in pronunciation and grammar and correct them before they become habits. A fixed timetable also keeps learners going when they feel lazy. An English club is friendly and often free, but beginners may stay silent while confident members do most of the talking, and mistakes are rarely corrected. An online application is convenient, yet talking to a phone is quite different from talking to a person, and it is easy to give up. A course costs more, but I believe the progress is worth the money.",
    },
    "part3": {
        "topic": "Learning a foreign language early is good for children.",
        "ideas": ["Better pronunciation", "More confidence", "More future opportunities"],
        "follow": ["Are there any disadvantages of starting too early?", "Should parents speak a foreign language with their children at home?", "Will translation technology make language learning unnecessary?"],
        "sample": "I believe an early start is good for children, provided that lessons are enjoyable. To begin with, young children usually imitate sounds very well, so they tend to develop natural pronunciation. They are also less afraid of making mistakes, which builds confidence that lasts into adulthood. In addition, someone who begins early has many years to practise, and that can open doors to scholarships and better jobs. However, I would add that children still need a strong foundation in their mother tongue.",
    },
}
