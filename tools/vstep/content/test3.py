from lib import q, clip, passage

TITLE = "Đề luyện số 3"

PART1 = [
    clip("Announcement 1", """
W: Hello, everyone. This is a reminder that the English club will not meet on Thursday this week because the hall is being used for a job fair. Instead, we'll get together on Saturday morning at half past nine in the small meeting room next to the cafeteria. Our topic will still be travel, so please bring a photograph from a trip you enjoyed.
""", [q("Why will the club not meet on Thursday?", "Another event is using the hall", "The leader is travelling", "The cafeteria is closed", "Most of the members have to work that day",
        "Hội trường được dùng cho hội chợ việc làm.")]),
    clip("Announcement 2", """
M: May I have your attention, please? A small black backpack has been found near the ticket machines on Platform Two. It contains some school books and a blue water bottle. If you think it belongs to you, please come to the station office beside the main entrance. You will be asked to describe what is inside before it can be returned to you.
""", [q("What must the owner do to get the backpack back?", "Say what it contains", "Show a train ticket", "Go to Platform Two", "Pay a small fee",
        "Phải mô tả đồ bên trong trước khi nhận lại.")]),
    clip("Announcement 3", """
W: Welcome to Green Mountain National Park. Because there has been very little rain this month, the risk of fire is high. Lighting campfires is forbidden everywhere in the park until further notice. You may still use the gas stoves in the picnic area beside the visitor centre. The waterfall trail is open, but the path to the summit is closed for repairs.
""", [q("What are visitors not allowed to do?", "Light campfires", "Use gas stoves", "Walk to the waterfall", "Have a picnic",
        "Ít mưa nên cấm đốt lửa trại; bếp ga vẫn được dùng ở khu picnic.")]),
    clip("Announcement 4", """
M: This is a message for all staff. The new electronic entry system will start working on the first of next month. From that day, the old paper passes will no longer open the doors. Please collect your new card from the security desk between now and the twenty-fifth. You'll need to bring a recent photograph. If you lose your card later, a replacement will cost fifty thousand dong.
""", [q("What do staff need to bring to get the new card?", "A recent photograph", "Their old paper pass", "Fifty thousand dong", "A letter from their manager",
        "“You'll need to bring a recent photograph.” Phí 50.000 chỉ khi làm mất thẻ.")]),
    clip("Announcement 5", """
W: Good afternoon. The blood donation bus is parked outside the main library today until four o'clock. Anyone between eighteen and sixty years old who is in good health is welcome. Please eat a light meal before you come, and remember to carry your identity card. Each donor will be given a drink, some biscuits and a certificate. The whole visit takes about forty minutes.
""", [q("What should people do before giving blood?", "Have something light to eat", "Drink plenty of coffee", "Fast for several hours", "Get a certificate from a doctor",
        "“Please eat a light meal before you come.”")]),
    clip("Announcement 6", """
M: Thank you for choosing City Bikes. To rent a bicycle, scan the code on the frame with your phone. The first fifteen minutes cost five thousand dong, and after that you pay three thousand for every ten minutes. When you finish, you must leave the bike at one of our marked stations. Bikes left elsewhere will result in an extra charge, even if you lock them properly.
""", [q("When will a rider pay an extra charge?", "When the bike is not left at a station", "When the ride lasts over fifteen minutes", "When the bike is not locked", "When the code is scanned twice",
        "Để xe ngoài trạm sẽ bị tính thêm phí, kể cả khi khoá cẩn thận.")]),
    clip("Announcement 7", """
W: Here is some news about this year's student film competition. Films must be no longer than eight minutes and may be on any subject, but they must include English subtitles. You can work alone or in a team of up to four. The closing date has been extended to the twentieth of April. The winners will see their films shown at the city cinema in May.
""", [q("What must every film have?", "English subtitles", "Four team members", "A subject about the city", "At least eight minutes of action",
        "“They must include English subtitles.”")]),
    clip("Announcement 8", """
M: Attention, customers. Our bakery has just taken a fresh batch of bread from the oven, and for the next thirty minutes all loaves are two for the price of one. The offer does not include cakes or pastries. Please note that our car park will close early this evening, at eight instead of ten, because the surface is going to be painted overnight.
""", [q("Why will the car park close early today?", "It is going to be painted", "The bakery is closing", "There is a special offer", "A delivery is expected",
        "Bãi xe đóng sớm vì sẽ sơn mặt bãi qua đêm.")]),
]

PART2 = [
    clip("Conversation 1: At the library", """
M: Excuse me. I'm trying to find a book for my assignment, but the computer says it's on loan.
W: Let me check. What's the title?
M: Urban Planning in Southeast Asia, by Lawson.
W: Yes, we have two copies. One is out until the twenty-eighth, and the other is in the short-loan collection.
M: What does that mean?
W: It's for books that many students need. You can borrow it for one day only, or use it here for three hours.
M: My essay is due on Friday, so that might be enough. Can I take it home tonight?
W: You can take it after six o'clock, as long as you bring it back by ten tomorrow morning.
M: And if I'm late?
W: There's a fine of twenty thousand dong for every hour, I'm afraid. We're strict because other people are waiting.
M: I'd better set an alarm. Is there anything else on the same subject?
W: Have you tried the online journals? You can search them from home with your student number.
M: I did, but I got thousands of results.
W: That happens. Try adding the name of the city you're studying, and limit the search to the last five years.
M: I didn't know you could do that.
W: We run a short class on searching every Wednesday at two. It lasts forty-five minutes.
M: This Wednesday I've got a lecture until three.
W: Then you could book a one-to-one session with a librarian. There are still some times on Tuesday.
M: Tuesday afternoon would be great.
W: Four o'clock?
M: Perfect. Do I need to bring anything?
W: Just your essay question and the list of sources you've found so far.
""", [
        q("What is the man's problem?", "A book he needs has been borrowed", "He has lost his student number", "He has to pay a library fine", "His essay question has changed",
          "Máy báo sách đang được mượn."),
        q("How long can the man keep the short-loan copy at home?", "Overnight until ten the next morning", "Until the twenty-eighth", "For three days", "For one week",
          "Mượn sau 6 giờ tối, trả trước 10 giờ sáng hôm sau."),
        q("What advice does the librarian give about searching online?", "Narrow the search by place and date", "Use only books published abroad", "Search only on Wednesdays", "Read through the first thousand results with care",
          "Thêm tên thành phố và giới hạn 5 năm gần đây."),
        q("What will the man do on Tuesday?", "Meet a librarian individually", "Attend a lecture until three", "Join the weekly search class", "Hand in his essay",
          "Anh đặt buổi hướng dẫn riêng lúc 4 giờ thứ Ba."),
    ]),
    clip("Conversation 2: Joining a gym", """
W: Hi. I'm thinking of joining. Could you tell me about the different memberships?
M: Of course. There are three. Full membership is six hundred thousand dong a month and you can come at any time. Off-peak is four hundred thousand, for weekdays before four in the afternoon.
W: And the third?
M: That's a ten-visit card for five hundred thousand. You have three months to use the visits.
W: I work in an office until half past five, so off-peak is no good.
M: How often do you think you'll come?
W: I'd love to say every day, but honestly, probably once a week. Twice if I'm feeling energetic.
M: In that case I'd suggest the ten-visit card to begin with. If you find you're coming more often, you can change to full membership, and we'll take what you've paid off the first month.
W: That's fair. Are classes included?
M: Yoga and dance classes are included with full membership. With the card, each class counts as one visit.
W: Are the evening classes crowded?
M: The Monday yoga class usually fills up. Thursday is quieter. You can reserve a place on our app up to two days before.
W: I used to swim. Is there a pool?
M: Not here, I'm afraid. Our other branch near the university has one, and the card works there too.
W: Do I need a medical certificate?
M: No, but we ask you to fill in a health form. I had a look at your face when I mentioned running machines.
W: I hurt my knee last year. My doctor says cycling is fine but I shouldn't run.
M: Write that on the form, and one of our trainers will plan a programme for you. The first session is free.
W: Great. I'll take the card.
""", [
        q("Why is off-peak membership unsuitable for the woman?", "She is at work during those hours", "It costs more than the other types", "It does not include the pool", "It lasts only three months",
          "Cô làm đến 5:30, còn off-peak chỉ trước 4 giờ chiều."),
        q("Why does the man recommend the ten-visit card?", "She does not expect to come very often", "She wants to attend classes every day", "It includes all classes free", "It can be shared with a friend or family member",
          "Cô chỉ đi 1–2 lần mỗi tuần."),
        q("What does the man say about the Thursday yoga class?", "It has fewer people than Monday's", "It is usually full", "It cannot be reserved", "It takes place at the other branch",
          "“Thursday is quieter.”"),
        q("What health problem does the woman mention?", "An injured knee", "A bad back", "Heart trouble", "A sore shoulder",
          "Cô bị đau đầu gối năm ngoái, không nên chạy."),
    ]),
    clip("Conversation 3: A research project", """
W: So, Khoa, we need to decide how to collect information for our project on students' breakfast habits.
M: I've drafted a questionnaire. It has twenty-five questions.
W: Twenty-five? Would you finish that if someone stopped you between classes?
M: Probably not. What would you cut?
W: Anything we aren't going to use. Why do we ask where they were born?
M: I suppose it's not necessary. I could get it down to ten.
W: Good. And I think we should talk to a few people as well. Numbers will tell us how many skip breakfast, but not why.
M: Interviews take ages, though. We've only got three weeks.
W: Six short ones would be enough. Fifteen minutes each.
M: All right. How will we find people for the questionnaire? I could post it in our class group.
W: That only reaches students in our own faculty, and most of them have the same timetable.
M: So their mornings are all alike.
W: Exactly. Why don't we stand outside the main canteen and the library on different days?
M: People who eat in the canteen are more likely to have breakfast.
W: True. So the library and the bus stop, then.
M: I'm happy with that. Who does what?
W: You're better with figures. If you handle the questionnaire results, I'll arrange the interviews.
M: Deal. But I'd like to sit in on the first interview, to learn how you do it.
W: Of course. Let's test the questionnaire on a couple of friends before we print it.
M: I'll ask my roommates tonight and send you the changes tomorrow.
""", [
        q("What is the woman's concern about the questionnaire?", "It is too long", "It is too difficult to print", "It has no question about breakfast", "It was written by another faculty",
          "25 câu là quá dài với người bị chặn giữa giờ."),
        q("Why does the woman want to do interviews?", "To find out the reasons behind behaviour", "To save time", "To replace the questionnaire completely", "To practise speaking English",
          "Con số cho biết bao nhiêu người bỏ bữa, không cho biết vì sao."),
        q("Why do they decide not to use the canteen?", "People there may not represent all students", "It is closed in the mornings", "It is too far from the library", "They have not been given permission to stand there",
          "Người ăn ở căn tin dễ là người có ăn sáng, mẫu bị lệch."),
        q("What will the man do tonight?", "Try the questionnaire on his roommates", "Arrange six interviews", "Print the final copies", "Stand at the bus stop",
          "“I'll ask my roommates tonight.”"),
    ]),
]

PART3 = [
    clip("Talk 1: Habits", """
W: Most of us believe that our daily behaviour results from decisions. In fact, a surprising share of what we do is repeated in the same place at the same time with very little thought. That is what psychologists mean by a habit.
W: It helps to picture three parts. First there is a cue, something that sets the behaviour off: the alarm, the smell of coffee, the moment you sit down on the sofa. Then comes the routine itself. Finally there is a reward, which makes the brain more likely to repeat the sequence next time.
W: How long does a new habit take to form? You may have heard that it takes twenty-one days. There is no good evidence for such a fixed number. In one well-known study, the time needed for an action to become automatic varied enormously between people, from under three weeks to many months, with an average of a little over two months. Missing a single day did not ruin the process.
W: This has practical consequences. If you want to build a habit, make it small enough to do on a bad day. Reading one page is better than planning to read fifty and reading nothing. Attach it to something you already do, so that the old action becomes the cue for the new one. After I brush my teeth, I will review five words.
W: And if you want to break a habit, don't rely on willpower alone. Change the surroundings. Someone who checks a phone in bed is helped far more by charging it in another room than by repeating a promise. We like to think that disciplined people resist temptation heroically. Quite often they have simply arranged their lives so that they meet less of it.
""", [
        q("How does the speaker describe a habit?", "Behaviour repeated with little conscious thought", "A decision made carefully each day", "An action that is always harmful", "A skill that can only be learned during early childhood",
          "Hành vi lặp lại cùng nơi cùng lúc mà ít suy nghĩ."),
        q("What is the function of a reward?", "It makes the behaviour more likely to happen again", "It starts the routine", "It stops the sequence", "It reminds us of the cue",
          "Phần thưởng khiến não muốn lặp lại chuỗi."),
        q("What does the speaker say about the idea of twenty-one days?", "It is not supported by good evidence", "It was proved by a famous study", "It applies only to reading", "It is the average time for most people",
          "Không có bằng chứng cho con số cố định; trung bình hơn hai tháng."),
        q("What example shows linking a new habit to an old one?", "Reviewing words after brushing teeth", "Reading fifty pages at once", "Charging a phone in another room", "Drinking coffee when the alarm rings",
          "“After I brush my teeth, I will review five words.”"),
        q("According to the speaker, disciplined people often", "organise their surroundings to avoid temptation", "are born with much stronger willpower than other people", "never use a mobile phone", "change their habits every week",
          "Họ sắp xếp đời sống để ít gặp cám dỗ."),
    ]),
    clip("Talk 2: Rice and the climate", """
M: Rice feeds roughly half of the world's population, so any change in the way it is grown matters. Today I'd like to explain one change that sounds almost too simple: letting the fields dry out from time to time.
M: Traditionally, many farmers keep their paddy fields covered in water for most of the season. The water controls weeds, and it gives a sense of security. But under water, the soil has very little oxygen, and in those conditions certain microorganisms produce methane, a powerful greenhouse gas.
M: With the method called alternate wetting and drying, the farmer lets the water level fall below the surface before irrigating again. A plastic tube with holes, pushed into the ground, shows how deep the water is. When oxygen reaches the soil, the organisms that make methane become much less active. Studies have found that emissions can fall considerably, while water use goes down too and yields can be maintained if the timing is right.
M: So why doesn't every farmer do it? There are good reasons. Where fields are uneven, or where irrigation is shared, a farmer cannot control when the water arrives. If you let your field dry and the pump does not run on the day you expect, your crop suffers. In places where farmers pay a fixed fee for water, using less saves them nothing. And drying can allow more weeds to grow.
M: The lesson is that a technique is not adopted just because it works in an experiment. It needs level fields, reliable pumping, neighbours who cooperate and some reward for the person taking the risk. Policy makers who ignore the last point are usually disappointed.
""", [
        q("What is the talk mainly about?", "A way of watering rice that can reduce emissions", "The history of rice eating", "A new variety of rice that can be grown without any water", "How to remove weeds by hand",
          "Phương pháp tưới ngập – khô xen kẽ."),
        q("Why is methane produced in flooded fields?", "The soil contains very little oxygen", "The water is too cold", "Weeds release the gas", "Plastic tubes block the air",
          "Đất ngập thiếu oxy, vi sinh vật sinh methane."),
        q("What is the plastic tube used for?", "Checking the water level below the surface", "Carrying water from the pump", "Collecting methane gas", "Keeping weeds under control",
          "Ống đục lỗ cho biết nước sâu đến đâu."),
        q("Why might a farmer gain nothing from using less water?", "The water fee is fixed", "Water is always free", "The yield is certain to fall", "Neighbours take the extra rice",
          "Trả phí cố định nên tiết kiệm nước không giảm tiền."),
        q("What point does the speaker make at the end?", "Farmers need the right conditions and some reward before adopting a method", "Experiments are of no practical use", "Policy makers should force farmers to change", "Keeping rice fields flooded all season is still the safest choice for the climate",
          "Kỹ thuật cần ruộng phẳng, bơm ổn định, hợp tác và phần thưởng cho người chịu rủi ro."),
    ]),
    clip("Talk 3: Writing and the history of reading", """
W: When you read silently on the bus, you probably don't think of it as a skill with a history. Yet the way people read has changed a great deal.
W: In the ancient Mediterranean world, reading aloud was very common. One reason was the page itself. In many Greek and Latin manuscripts, words followed one another without spaces. Speaking the letters helped the reader to discover where each word ended. Silent reading was certainly possible, and historians argue about how rare it was, so we should not imagine that nobody could do it.
W: During the Middle Ages, scribes in parts of Europe, beginning with Irish and English monasteries, increasingly left spaces between words. Over several centuries this became normal. With clearer pages, readers could move their eyes quickly and quietly.
W: Then came printing. In East Asia, printing from carved wooden blocks was well established long before Europe had a press. In fifteenth-century Germany, Gutenberg developed a system of movable metal type that suited the alphabet very well. Books became cheaper, more people learned to read, and readers could compare several texts instead of memorising one.
W: Each change brought worries. Some feared that written records would weaken memory. Later, people complained that there were too many books for anyone to judge. If that sounds familiar, it should. We now say similar things about screens. Research suggests that for long, demanding texts, many readers understand somewhat more from paper, especially when they are short of time. But the difference is modest, and it depends on how one reads. The screen does not forbid careful attention. It only makes it very easy to leave the page.
""", [
        q("Why was reading aloud helpful with many ancient manuscripts?", "There were no spaces between words", "The letters were very small", "Books were shared by large families", "Silent reading was forbidden by law",
          "Đọc thành tiếng giúp nhận ra ranh giới từ."),
        q("What does the speaker say about silent reading in ancient times?", "It was possible, though its frequency is debated", "It was completely unknown", "It was the normal way to read", "It was practised only by children",
          "Không nên nghĩ là không ai đọc thầm được."),
        q("Where did the practice of separating words increasingly begin in medieval Europe?", "In Irish and English monasteries", "In German printing houses", "In Greek schools", "In Italian markets",
          "“beginning with Irish and English monasteries”."),
        q("What does the speaker say about printing in East Asia?", "Block printing existed long before the European press", "It depended from the very start on the metal type that Gutenberg designed", "It made books more expensive", "It appeared after the fifteenth century",
          "In mộc bản đã phổ biến ở Đông Á trước khi châu Âu có máy in."),
        q("What is the speaker's view of reading on screens?", "Careful reading is possible, but distraction is easy", "It makes understanding impossible", "It is always better than paper", "It is certain to weaken people's memory permanently",
          "Màn hình không cấm tập trung, chỉ làm việc rời trang quá dễ."),
    ]),
]

READING = [
    passage("A Garden on the Roof", "B1", """
When Mrs. Lan moved into a narrow house in a crowded part of Hanoi, the only open space she had was the flat roof. For a year she used it for hanging washing. Then a neighbour gave her two boxes of soil and a handful of spinach seeds. Today the roof holds tomatoes, herbs, beans climbing up bamboo frames and even a small lemon tree. She says her family has not bought leafy vegetables in summer for three years.

Roof gardens like hers have become a familiar sight in Vietnamese cities. Some people start them because they worry about chemicals in food from unknown sources. Others miss the countryside where they grew up, or simply want a quiet corner away from the noise of the street. A few have turned it into a serious hobby, exchanging seeds and advice with other growers in online groups and comparing photographs of their harvests. Retired people, in particular, often say that the daily routine of watering and weeding keeps them active.

The benefits are not limited to the dinner table. A layer of plants and soil shades the roof, so the rooms below stay cooler in hot weather. Kitchen waste such as vegetable peel can be turned into compost instead of being thrown away. Children who help to plant seeds learn that food does not begin in a plastic bag.

Gardening above the street is not as easy as it looks, though. Wet soil is extremely heavy, and an old building may not be strong enough to carry it. Water that cannot drain away will sooner or later leak into the ceiling. Strong sun and wind dry out small pots within hours, and during storms loose objects can fall onto people below. Experts advise owners to check the structure first, to waterproof the floor and to place heavy containers near walls and columns, where the building is strongest. They also suggest fixing loose items firmly and moving small pots to a sheltered corner when a storm is forecast.

Beginners are also advised not to expect too much too soon. Buying expensive equipment before learning what grows well is a common mistake. It is wiser to start with a few easy plants, such as water spinach or mint, and to watch how the sun moves across the roof. Foam boxes and old buckets work perfectly well if they have holes in the bottom.

A roof garden will rarely feed a whole family all year round, and it may not even save money once soil, seeds and time are counted. Mrs. Lan does not seem to mind. When asked what she values most, she does not mention the vegetables at all. It is, she says, the half hour each morning when the city is still quiet and something has grown a little overnight.
""", [
        q("What is the passage mainly about?", "The attractions and challenges of growing plants on city roofs", "How one woman became a successful farmer", "The dangers of chemicals in food", "Ways to repair old buildings in Hanoi",
          "Bài nói về lợi ích và khó khăn của vườn trên mái."),
        q("How did Mrs. Lan begin her garden?", "A neighbour gave her soil and seeds", "She bought a lemon tree", "She decided to follow some advice from gardening experts", "She moved from the countryside",
          "“a neighbour gave her two boxes of soil and a handful of spinach seeds”."),
        q("Which reason for starting a roof garden is NOT mentioned?", "Earning money by selling vegetables", "Concern about chemicals", "Missing life in the countryside", "Wanting a quiet place",
          "Không nhắc việc bán rau kiếm tiền."),
        q("How can a roof garden affect the house?", "It keeps the rooms underneath cooler", "It makes the walls stronger", "It reduces the noise inside", "It stops rainwater from leaking through the ceiling",
          "Cây và đất che nắng cho mái."),
        q("The word “compost” in paragraph 3 refers to", "decayed material used to improve soil", "a container for washing vegetables", "a kind of climbing plant", "waterproof paint",
          "Rác bếp biến thành phân ủ thay vì vứt đi."),
        q("What problem may wet soil cause?", "It may be too heavy for an old building", "It attracts strong winds", "It makes the ceiling underneath dry out and crack", "It spoils the seeds",
          "Đất ướt rất nặng."),
        q("Where should heavy containers be put?", "Close to walls and columns", "In the middle of the roof", "Along the edge above the street", "Under the washing lines",
          "Đặt gần tường và cột, nơi kết cấu chắc nhất."),
        q("The word “they” in “if they have holes in the bottom” refers to", "foam boxes and old buckets", "easy plants", "beginners", "expensive tools",
          "“Foam boxes and old buckets work perfectly well if they have holes.”"),
        q("What does the writer say about saving money?", "A roof garden may not actually be cheaper", "Saving money is the main reason why anyone should have a garden", "Families can stop buying all food", "Equipment quickly pays for itself",
          "Tính cả đất, giống, công thì có thể không tiết kiệm."),
        q("What does Mrs. Lan value most?", "A peaceful moment watching things grow", "The amount of food she harvests", "The praise of her neighbours", "The exercise of carrying soil",
          "Nửa giờ buổi sáng yên tĩnh."),
    ]),
    passage("Why We Trust Online Reviews", "B2", """
Before booking a room or buying a rice cooker, millions of people do the same thing: they scroll down to the reviews. A few lines written by a stranger can carry more weight than the manufacturer's most expensive advertisement. The reason seems obvious. A company is paid to praise its product, whereas another customer apparently has nothing to gain.

That assumption is not always safe. Some sellers write flattering comments about themselves, or pay others to do so. Gifts and discounts are offered in exchange for five stars. Occasionally a business attacks a rival with invented complaints. Some of these messages are easy to spot, with vague compliments repeated in almost identical words, but others are written with considerable skill. Large platforms use software and human staff to remove such material, but those who produce it keep changing their methods.

Even completely honest reviews can give a distorted picture. People are more likely to write when they are delighted or furious than when their experience was merely acceptable. The quietly satisfied majority says little. Furthermore, a rating is affected by expectations. A simple guesthouse that costs very little may receive higher marks than a luxury hotel, not because it is better but because guests expected less.

Numbers can mislead in another way. A product with a perfect score from three buyers looks superior to one rated four and a half by three thousand. It would be wiser to have far more confidence in the second figure, since a handful of opinions can easily be the result of chance, or of the seller's relatives. The date matters as well, because a restaurant may have changed its cook or its owner since the older comments were posted.

None of this means that reviews are useless. Read with some care, they are remarkably informative. The most helpful comments are usually specific: the zip broke after two weeks, the room faced a building site, the battery lasted a full day. Such details can be checked against other reports, and when the same fault appears repeatedly, it is probably real. Middle ratings are often worth reading, because their authors tend to mention both strengths and weaknesses. It also helps to ask whether the reviewer's needs resemble your own. A complaint that a suitcase is small is of little interest if you want a small suitcase.

Perhaps the deeper point is that reviews work best as evidence rather than as a vote. A star average invites us to hand our decision to the crowd. Reading what people actually report, and weighing it against what we want, keeps the decision where it belongs. It takes a few minutes longer, but it is usually time well spent, particularly when the purchase is expensive or hard to return. A cheap phone cable hardly needs such care; a washing machine or a family holiday probably does.
""", [
        q("What is the best title for the passage?", "Reading online reviews wisely", "How advertisements are made", "Why luxury hotels get low marks", "The end of online shopping",
          "Bài nói về cách đọc đánh giá một cách tỉnh táo."),
        q("Why do people often trust reviews more than advertisements?", "Reviewers seem to have no personal interest", "Reviews are longer and more detailed", "Companies are not allowed to advertise honestly", "Reviews are written by experts",
          "Khách hàng khác dường như không được lợi gì."),
        q("The word “flattering” in paragraph 2 is closest in meaning to", "full of praise", "very long", "carefully checked", "rather angry",
          "Lời tự khen."),
        q("Which dishonest practice is NOT mentioned?", "Stealing customers' accounts", "Paying people to write praise", "Offering gifts for high ratings", "Inventing complaints about competitors",
          "Không nhắc đánh cắp tài khoản."),
        q("According to paragraph 3, who is least likely to write a review?", "Customers who found the product acceptable", "Customers who were extremely pleased", "Customers who were very angry", "Customers who expected more",
          "Đa số hài lòng vừa phải ít viết."),
        q("Why might a cheap guesthouse receive higher marks than a luxury hotel?", "Its guests expected less", "Its rooms are larger", "Its owner writes the reviews", "It has fewer guests",
          "Điểm chịu ảnh hưởng của kỳ vọng."),
        q("The phrase “the second figure” refers to", "the rating from three thousand buyers", "the perfect score from three buyers", "the price of the product", "the number of complaints",
          "Điểm 4,5 từ 3.000 người."),
        q("Why are middle ratings often useful?", "They tend to describe both good and bad points", "They are the ones that sellers are never able to write", "They give the exact price", "They are the most common",
          "Người chấm trung bình thường nêu cả ưu lẫn nhược."),
        q("What does the example of the small suitcase show?", "A complaint may not matter to a buyer with different needs", "Small suitcases are badly made", "Reviewers rarely mention size", "Sellers should make bigger products",
          "Cần xét nhu cầu người viết có giống mình không."),
        q("What does the writer suggest in the final paragraph?", "Use reviews as information to support your own judgement", "Always choose the highest average", "Ignore what other people say", "Buy only those products that can easily be returned to the shop afterwards",
          "Đánh giá là bằng chứng, không phải lá phiếu."),
    ]),
    passage("The Slow Science of Restoring Mangroves", "B2", """
Along many tropical coasts, mangrove forests stand where land and sea meet. Their tangled roots reduce the force of waves, hold mud in place and shelter young fish and crabs. The waterlogged soil beneath them also stores large amounts of carbon. Yet during the twentieth century, vast areas were cleared for shrimp ponds, rice fields, timber and building. Coastal communities often noticed the loss only when storms began to damage their sea walls more severely and catches near the shore declined.

As the value of these forests became clearer, planting programmes multiplied. The method appeared straightforward: collect seedlings, push them into the mud and count them. Volunteers could be photographed, and organisations could report impressive totals. In a number of places, however, most of the young trees were dead within a year or two.

The explanation usually lies in the choice of site. Mangroves are not simply trees that tolerate salt water. They need to be flooded and exposed in a particular rhythm. Seedlings placed too low on the shore remain under water for too long and suffocate. Open mudflats are attractive to planters because nobody owns or uses them, but they are often bare for exactly this reason. Mud that has never supported a forest is unlikely to begin now. Planting there may even damage the habitat of birds that feed on the flats. A project can therefore reach its planting target and still leave the coast worse off than before, while the report describes it as a success.

A different approach starts by asking why the forest disappeared and why it has not returned by itself. In an abandoned shrimp pond, for instance, the banks may still block the tide. Breaking them in the right places can restore the natural flow of water. If mature mangroves grow nearby, their seeds will then arrive without help, and the species that survive will be those suited to each spot. Where seeds cannot reach the area, planting still has a role, but it follows the repair of conditions and does not replace it.

This work requires knowledge that specialists do not always possess. People who fish along a coast can often say where the forest used to grow, how the channels have shifted and which areas are dry at what season. They also have the most to lose. A project that closes access to fishing grounds without offering anything in return is unlikely to be respected for long.

The implications for funding are awkward. It is easy to pay for a number of seedlings, and much harder to pay for patient observation and negotiation over several years. Success is better measured by the area of healthy forest after a decade than by the number of plants on the first day. Donors who accept this will have less to announce in the short term, and considerably more to show later.
""", [
        q("What is the writer's main point?", "Restoring mangroves depends on creating suitable conditions, not just planting", "Mangroves should be replaced by shrimp ponds", "Volunteers are the key to all successful projects", "Planting seedlings on open mudflats is the most effective method available to coastal communities",
          "Phục hồi cần sửa điều kiện sống trước khi trồng."),
        q("Which benefit of mangroves is NOT mentioned?", "Producing fresh drinking water", "Reducing the force of waves", "Sheltering young sea animals", "Storing carbon",
          "Đoạn 1 không nhắc nước uống."),
        q("The word “multiplied” in paragraph 2 is closest in meaning to", "increased in number", "became cheaper", "were cancelled", "grew more scientific",
          "Chương trình trồng rừng tăng nhanh."),
        q("Why do seedlings planted too low on the shore die?", "They stay under water for too long", "The water there is not salty enough", "Birds eat them", "Fishing boats remove them",
          "Ngập quá lâu nên ngạt."),
        q("Why are open mudflats attractive to planters?", "No one owns or uses them", "Forests grow there very quickly", "They are rich in seeds", "Birds do not visit them",
          "“nobody owns or uses them”."),
        q("In an abandoned shrimp pond, what may need to be done first?", "Open the banks so the tide can flow", "Add more salt to the water", "Plant several species at once", "Build higher walls",
          "Phá bờ đúng chỗ để khôi phục dòng triều."),
        q("The word “their” in “their seeds will then arrive” refers to", "mature mangroves nearby", "shrimp farmers", "the banks of the pond", "planting programmes",
          "Hạt của cây ngập mặn trưởng thành gần đó."),
        q("Why is local knowledge valuable?", "Local people know how the coast has changed", "Local people can pay for seedlings", "Specialists refuse to visit the coast", "Fishing is no longer practised there",
          "Ngư dân biết rừng từng mọc đâu, lạch đã đổi ra sao."),
        q("How does the writer think success should be measured?", "By the area of healthy forest after many years", "By the total number of seedlings planted on the very first day", "By the number of photographs", "By the amount donated",
          "Diện tích rừng khoẻ sau 10 năm."),
        q("What can be inferred about donors who fund long-term work?", "They will need patience before seeing results", "They will pay less in total", "They will receive immediate publicity", "They will own the restored land",
          "Ngắn hạn ít có gì để công bố, về sau nhiều hơn."),
    ]),
    passage("Expertise and the Limits of Intuition", "C1", """
An experienced firefighter orders a team out of a burning building moments before the floor collapses, and cannot say what alerted him. A chess master glances at a board and sees a strong move that a novice would not find in an hour. Stories of this kind have given intuition an almost magical reputation. They have also encouraged a great many people, with far less justification, to trust their own.

Intuition is better understood as recognition. Through long exposure, an expert stores an enormous number of patterns together with what tended to follow them. A new situation calls up a familiar one, and with it a sense of what to do, often before any reason can be put into words. There is nothing supernatural in this. It is the same process by which we recognise a friend's face without listing its features. What looks like a flash of insight is usually the product of many ordinary hours, during which the expert has seen similar cases, acted on them and discovered what happened next.

It follows that the process is only as good as the experience that fed it. The psychologists Daniel Kahneman and Gary Klein, who began from rather different views of expert judgement, came to agree on two conditions for trusting it. The environment must be sufficiently regular for there to be patterns worth learning, and the person must have had the opportunity to learn them, principally through prompt and clear feedback. A nurse on a busy ward meets both requirements in many respects: symptoms follow recognisable courses, and she soon discovers whether her concern was warranted. Someone forecasting political events ten years ahead meets neither. The world he is judging is unstable, and by the time the answer arrives, he may have forgotten precisely what he predicted.

The trouble is that confidence does not reliably distinguish between these cases. A fluent, coherent story produces a feeling of certainty whether or not it rests on anything solid. Indeed, the less we know, the easier it can be to construct a tidy account, since there are fewer awkward facts to fit into it. Listeners are apt to reward the assured speaker over the hesitant one, which gives the professional forecaster little reason to express doubt.

The sensible conclusion is not that intuition should give way to rules in every domain. Rules are blind to the unusual case that an experienced eye may catch. Nor is it that experts are frauds. It is that the question to ask about a judgement is not how strongly it is felt but how it was acquired. Has this person seen many situations of this kind? Did reality have a chance to correct him? Where the answer is yes, a hunch deserves attention even when it cannot be defended. Where the answer is no, the same hunch is a guess wearing the clothes of knowledge, and it should be treated as such, preferably by checking it against records, base rates or the views of someone who has no stake in its being right.
""", [
        q("What is the main purpose of the passage?", "To explain when expert intuition can reasonably be trusted", "To prove that intuition is supernatural", "To argue that written rules should now replace human experts in every field", "To describe how chess is learned",
          "Bài nêu điều kiện để tin vào trực giác chuyên gia."),
        q("Why does the writer mention the firefighter and the chess master?", "To show why intuition has an impressive reputation", "To compare two dangerous professions", "To show that experts can always explain themselves", "To argue that novices are better decision makers",
          "Những câu chuyện khiến trực giác có tiếng gần như thần kỳ."),
        q("According to paragraph 2, intuition is essentially", "recognising patterns from past experience", "a gift that some people are born with", "reasoning carried out slowly in words", "a random choice between options",
          "“Intuition is better understood as recognition.”"),
        q("What did Kahneman and Klein do?", "Agreed on conditions despite starting from different positions", "Continued to disagree completely about the value of expert judgement", "Studied only firefighters", "Showed that feedback is unnecessary",
          "Hai người xuất phát khác quan điểm nhưng đồng thuận hai điều kiện."),
        q("The word “warranted” in paragraph 3 is closest in meaning to", "justified", "recorded", "ignored", "shared",
          "Lo lắng của cô có cơ sở hay không."),
        q("Why is long-range political forecasting a poor setting for learning?", "The conditions are unstable and feedback comes very late", "Most forecasters have very little real interest in political events", "Patterns there are too simple", "Nurses are better at politics",
          "Không đạt cả hai điều kiện."),
        q("What does the writer say about confidence?", "It can be strong even when knowledge is weak", "It is the best sign of accuracy", "It always grows with more facts", "It is rare among forecasters",
          "Câu chuyện mạch lạc tạo cảm giác chắc chắn dù không có cơ sở."),
        q("Why might a professional forecaster avoid expressing doubt?", "Audiences tend to prefer confident speakers", "Doubt is forbidden in research", "Nobody ever takes the trouble to check whether forecasts were right", "Hesitant speakers are usually wrong",
          "Người nghe thưởng cho người nói chắc chắn."),
        q("The phrase “a guess wearing the clothes of knowledge” means that the hunch", "seems reliable but has no sound basis", "comes from a well-dressed expert", "is supported by many records", "is hidden from other people",
          "Trông như hiểu biết nhưng thực chất là đoán."),
        q("Which question would the writer most likely ask about a judgement?", "Has the person had chances to be corrected by reality?", "How strongly does the person feel it?", "How quickly was it expressed?", "Can it easily be turned into a clear and convincing story?",
          "Hỏi nó được hình thành thế nào."),
    ]),
]

WRITING = {
    "task1": {
        "prompt": "Your friend Alex has sent you an email.\n\n“I've just decided to start learning Vietnamese before my trip in the summer! What do you think is the best way for me to learn? What do you find difficult about learning a language? Could you help me in any way?”\n\nWrite an email to Alex, answering the questions.",
        "points": ["Khuyên cách học tiếng Việt", "Chia sẻ khó khăn của bản thân khi học ngoại ngữ", "Đề nghị giúp cụ thể", "Giọng thân mật"],
        "sample": "Hi Alex,\n\nWow, I'm so happy to hear that you're going to learn Vietnamese!\n\nIn my opinion, the best way to start is to listen a lot. Vietnamese has six tones in the standard northern accent, so try some podcasts for beginners and repeat short phrases aloud every day. An app is fine for vocabulary, but you'll also need a real person to check your pronunciation.\n\nWhen I learn English, the hardest part for me is speaking. I know many words, but they seem to disappear when someone is waiting for my answer! What helps me is practising a little and often, instead of studying for hours once a week.\n\nOf course I can help you. How about a video call every Sunday evening? We could spend half an hour speaking Vietnamese and half an hour speaking English, so we'd both benefit. I can also send you a list of useful phrases for your trip.\n\nLet me know if that suits you.\n\nBest wishes,\nMinh",
    },
    "task2": {
        "prompt": "Some people think that governments should spend money on public parks and sports facilities. Others believe the money would be better spent on healthcare.\n\nTo what extent do you agree that investing in parks and sports facilities is a good use of public money? Use specific reasons and examples.",
        "points": ["Nêu rõ mức độ đồng ý", "Hai luận điểm có giải thích và ví dụ", "Đề cập phản biện về y tế", "Kết luận nhất quán với mở bài"],
        "sample": "When public budgets are limited, spending on parks and sports grounds may look like a luxury compared with hospitals. However, I largely agree that such investment is a wise use of money, provided that basic medical services are not neglected.\n\nThe strongest reason is that these places can prevent illness. Many diseases that now fill hospital beds, including some forms of diabetes and heart disease, are linked to a lack of exercise. When there is a safe and pleasant park within walking distance, elderly people are more likely to do morning exercises and office workers to take an evening walk. A free football pitch can also give teenagers an alternative to spending hours in front of a screen.\n\nIn addition, green spaces improve the quality of life in ways that medicine cannot. In crowded districts where families live in small apartments, a park is often the only place where children can run and neighbours can meet. Trees also lower temperatures and make cities more comfortable in summer.\n\nAdmittedly, a patient who needs an operation cannot be helped by a playground, and a country with too few doctors or medicines must deal with those shortages first. Yet the choice is rarely all or nothing. A modest share of the budget, spent on well-maintained local facilities rather than on expensive stadiums, can benefit thousands of residents for many years.\n\nIn conclusion, I believe parks and sports facilities deserve public funding because they help people to stay healthy and connected. They should be seen as a partner of healthcare, not its rival.",
    },
}

SPEAKING = {
    "part1": [
        {"topic": "Your studies or work", "qs": ["What do you study, or what is your job?", "What do you enjoy most about it?", "What would you like to do in five years?"]},
        {"topic": "Weather", "qs": ["What kind of weather do you like best?", "How does the weather affect your mood?", "Has the weather in your area changed in recent years?"]},
    ],
    "part1_sample": "I'm a third-year student of business administration. What I enjoy most is working on group projects, because we get to study real companies and I learn a lot from my classmates. In five years, I'd like to be working in marketing for a food company, and perhaps preparing to start a small business of my own.",
    "part2": {
        "situation": "Your family wants to buy a birthday present for your grandfather, who has just retired. Three presents are suggested: a smartphone, a set of gardening tools, and a short holiday. Which is the most suitable?",
        "options": ["A smartphone", "A set of gardening tools", "A short holiday"],
        "sample": "I think a set of gardening tools is the most suitable present. After retiring, my grandfather suddenly has a lot of free time, and gardening would give him something to do every single day. It is gentle exercise, and he could share his vegetables with neighbours, which would keep him in touch with people. A smartphone is useful for video calls, but he already has a simple phone and finds small screens tiring. A holiday would be memorable, yet it lasts only a few days, and long journeys are not comfortable for him. So the tools would bring him pleasure for much longer.",
    },
    "part3": {
        "topic": "Public transport should be free in big cities.",
        "ideas": ["Fewer traffic jams", "Less air pollution", "Help for people with low incomes"],
        "follow": ["How could a city pay for free public transport?", "What else would persuade people to leave their motorbikes at home?", "Are there any groups who should travel free even if others pay?"],
        "sample": "Free public transport is an attractive idea, although I think price is only part of the problem. In its favour, more people might take the bus instead of riding a motorbike, which would reduce traffic jams and air pollution. It would also be a real help to students and low-income workers who travel every day. On the other hand, people will not use buses that are slow, crowded or far from home, even if they cost nothing. My view is that the city should first make services frequent and reliable, and offer free tickets to those who need them most.",
    },
}
