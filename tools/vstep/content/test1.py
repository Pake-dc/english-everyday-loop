from lib import q, clip, passage

TITLE = "Đề luyện số 1"

PART1 = [
    clip("Announcement 1", """
W: Attention, please, all passengers waiting for the two fifteen coach to Hai Phong. Because of road repairs near the bridge, this service will now leave from Bay Seven instead of Bay Four. The departure time has not changed, but the journey is likely to take about twenty minutes longer than usual. Please have your tickets ready before boarding.
""", [q("What has changed about the coach service?", "The bay it leaves from", "The time it departs", "The price of a ticket", "The place it is going to",
        "Thông báo nói xe “will now leave from Bay Seven instead of Bay Four”, còn giờ khởi hành giữ nguyên (“has not changed”).")]),
    clip("Announcement 2", """
M: Before you start the laboratory session, listen carefully. You must wear safety glasses at all times, even if you already wear ordinary glasses. Bags and coats should be left in the lockers outside, not under the benches. When you have finished, do not pour any liquid into the sink. Put it in the blue container by the door, and then wash your hands.
""", [q("Where should students put used liquids?", "In a container near the door", "In the sink", "In the lockers just outside the room", "Under the benches",
        "“Do not pour any liquid into the sink. Put it in the blue container by the door.”")]),
    clip("Announcement 3", """
W: Good afternoon, shoppers. To celebrate our tenth birthday, every customer who spends more than five hundred thousand dong today will receive a free cotton shopping bag. You can collect it from the information desk on the ground floor by showing your receipt. Please note that receipts from the food court cannot be used. The offer ends when the store closes at ten o'clock tonight.
""", [q("What must customers do to get the free bag?", "Show a receipt at the information desk", "Buy something in the food court", "Join a membership programme", "Visit the store before ten in the morning",
        "Khách nhận túi ở quầy thông tin “by showing your receipt”; hoá đơn ở khu ăn uống không được tính.")]),
    clip("Announcement 4", """
M: Hello, this is a message for members of the Riverside Sports Centre. The swimming pool will be closed from Monday to Wednesday next week so that the heating system can be replaced. The gym and the tennis courts will stay open as normal. To make up for the inconvenience, members may bring one guest free of charge during the whole of the following weekend.
""", [q("Why will the swimming pool be closed?", "A heating system is being replaced", "The water is being tested", "A competition is being held", "There are not enough staff to supervise it",
        "Lý do nêu rõ: “so that the heating system can be replaced”.")]),
    clip("Announcement 5", """
W: Welcome to the City Museum. Our guided tour in English begins at eleven o'clock and again at three. Each tour lasts about an hour and starts beside the large clock in the entrance hall. You are welcome to take photographs in most rooms, but flash is not allowed, and no photographs at all may be taken in the textile gallery, where the light could damage the cloth.
""", [q("What are visitors told about photography?", "It is completely forbidden in one gallery", "It is allowed everywhere without flash", "It requires a special ticket", "It is only allowed while taking part in a guided tour",
        "Được chụp ở hầu hết các phòng (không flash), nhưng “no photographs at all may be taken in the textile gallery”.")]),
    clip("Announcement 6", """
M: This is your weather update for the weekend. Saturday will begin dry and bright, but clouds will move in from the west during the afternoon, bringing heavy rain by early evening. Sunday will be much cooler, with strong winds along the coast, although inland areas should see some sunshine. If you are planning an outdoor activity, Saturday morning is clearly your best choice.
""", [q("When is the best time for outdoor activities?", "Saturday morning", "Saturday evening", "Sunday on the coast", "Sunday evening",
        "Câu kết: “Saturday morning is clearly your best choice” vì chiều tối thứ Bảy có mưa lớn.")]),
    clip("Announcement 7", """
W: Could I have your attention for a moment? The library will be trying out longer opening hours during the examination period. From the first of June, the second floor will stay open until midnight from Sunday to Thursday. After nine p.m. you will need your student card to get in, and the borrowing desk will be closed, so please use the self-service machines.
""", [q("What will happen after nine p.m.?", "A student card will be needed to enter", "The second floor will close", "Students will not be able to borrow any books", "Staff will collect student cards",
        "Sau 9 giờ tối “you will need your student card to get in”; vẫn mượn được sách bằng máy tự phục vụ.")]),
    clip("Announcement 8", """
M: Thank you for calling Green Valley Dental Clinic. We are currently closed for staff training and will open again on Thursday at eight thirty. If you wish to change an appointment, please leave your name and telephone number after the tone, and a member of our team will ring you back. If you are in severe pain, please contact the emergency service at Central Hospital.
""", [q("What should a caller do to change an appointment?", "Leave a name and phone number", "Go to Central Hospital", "Call again after the tone", "Send an email to the clinic",
        "Muốn đổi lịch thì “leave your name and telephone number after the tone”. Bệnh viện chỉ dành cho trường hợp đau dữ dội.")]),
]

PART2 = [
    clip("Conversation 1: A part-time job", """
M: Hi, Linh. You look tired. Were you studying late again?
W: Not studying, actually. I started a part-time job at a café last week, and I've been doing the evening shift.
M: Really? I thought you wanted to concentrate on your final-year project.
W: I did. But my landlord has just raised the rent, and I didn't want to ask my parents for more money. They're already paying for my brother's school.
M: That makes sense. So how do you like it?
W: The work itself is fine. Making drinks is easier than I expected, and the manager is patient. The hard part is remembering what people order when six of them speak at once.
M: I can imagine. How many evenings are you there?
W: Four at the moment, Monday, Tuesday, Friday and Saturday. I finish at half past ten.
M: Four is a lot, with your project due in May.
W: I know. I've been thinking about that. My supervisor wants a first draft by the end of next month, and so far I've only written the introduction.
M: Could you work fewer evenings? Or only weekends?
W: Weekends pay more per hour, so that would help. But the manager needs someone on Mondays.
M: You could offer to train another student for Mondays. My flatmate Duc is looking for work, and he used to work in a tea shop.
W: That's a great idea. If Duc takes Monday and Tuesday, I'd have two more free evenings for the project.
M: I'll give you his number. But talk to your manager first, before you promise him anything.
W: Good point. I'm on shift on Friday, so I'll speak to her then.
M: And if the draft is giving you trouble, I can read it for you. I finished mine last term.
W: Thanks, Nam. I might send you the first chapter in two weeks.
""", [
        q("Why did the woman start working at the café?", "Her rent has gone up", "She wants experience for her career", "Her parents told her to", "Her project is about cafés",
          "Cô nói “my landlord has just raised the rent” và không muốn xin thêm tiền bố mẹ."),
        q("What does the woman find most difficult about the job?", "Remembering orders from several people", "Learning to make the drinks", "Dealing with a manager who has little patience", "Finishing work late at night",
          "“The hard part is remembering what people order when six of them speak at once.”"),
        q("What does the man suggest?", "Training another student to take over some shifts", "Leaving the job until May", "Asking for higher pay on Mondays", "Choosing a simpler topic for her final-year project",
          "Nam đề xuất cô đào tạo một sinh viên khác (Duc) làm thay ngày thứ Hai."),
        q("What will the woman do on Friday?", "Talk to her manager", "Telephone Duc", "Send the man her first chapter", "Meet her supervisor",
          "Nam khuyên nói với quản lý trước; cô đáp “I'm on shift on Friday, so I'll speak to her then.”"),
    ]),
    clip("Conversation 2: Booking a training room", """
W: Good morning, Lakeside Business Centre. How can I help you?
M: Good morning. My name's Peter Hall. I'd like to book a room for a staff training day on the eighteenth of March.
W: Certainly. How many people are you expecting?
M: Twenty-four at the moment, though it might go up to thirty.
W: In that case I wouldn't recommend the Garden Room. It's lovely, but it only holds twenty-five. The Harbour Room takes up to forty.
M: And what's the difference in price?
W: The Garden Room is two hundred pounds for the day, and the Harbour Room is two hundred and eighty. Both include a projector and wireless internet.
M: We'll take the Harbour Room, then. Can you provide lunch?
W: Yes. There's a hot buffet at fifteen pounds a head, or sandwiches and fruit at nine pounds.
M: Sandwiches will be fine. We'd rather have a short break and finish early. Some of our people have a long drive home.
W: No problem. What time would you like it served?
M: Could we say half past twelve?
W: There's another group in the dining area at half past twelve. Would a quarter past one suit you? Or we could bring the food to your room at twelve thirty.
M: Bringing it to the room would be perfect. Is there parking?
W: There are thirty free spaces behind the building. If those are full, the public car park on Mill Street charges five pounds a day.
M: Good. What do you need from me to confirm?
W: I'll email you a booking form this afternoon. We need it back, with a deposit of fifty pounds, within seven days.
M: And if we have to cancel?
W: The deposit is returned if you let us know at least two weeks before the date.
""", [
        q("Why does the man choose the Harbour Room?", "The number of people may increase", "It is cheaper than the other room", "It has a better view of the garden", "It is the only room with a projector",
          "Hiện có 24 người nhưng có thể lên 30, trong khi Garden Room chỉ chứa 25."),
        q("Why does the man prefer sandwiches?", "He wants the day to finish early", "His staff dislike hot food", "The buffet is not available that day", "He has a very small budget for food",
          "“We'd rather have a short break and finish early.”"),
        q("What is decided about lunch?", "It will be brought to their room at half past twelve", "It will be served in the dining area at a quarter past one", "It will be served in the dining area at half past twelve", "It will be ordered from Mill Street",
          "Khu ăn đã có nhóm khác lúc 12:30, nên mang đồ ăn đến phòng: “Bringing it to the room would be perfect.”"),
        q("What must the man do within seven days?", "Return a form with a deposit", "Pay the full price of the room", "Send a list of car numbers", "Confirm the lunch menu by telephone",
          "“We need it back, with a deposit of fifty pounds, within seven days.”"),
    ]),
    clip("Conversation 3: Feedback on a presentation", """
M: Dr. Morris, do you have a few minutes to talk about my presentation yesterday?
W: Of course, Huy. Sit down. How do you feel it went?
M: Honestly, not very well. I ran out of time and had to skip the last three slides.
W: That happened, yes. But let's start with what worked. Your opening was excellent. Beginning with a photograph of your own street after the flood made everyone pay attention.
M: I wasn't sure it was academic enough.
W: It was perfectly appropriate, because you connected it to your research question straight away. The problem was the middle section. You spent nearly eight minutes explaining how other cities manage floods.
M: I wanted to show I had done the reading.
W: I could see that. However, the audience wants to hear what you found. Choose two examples that relate directly to your study and leave the rest for the written report.
M: And the slides? Were they all right?
W: The maps were very clear. The tables were not. No one can read forty numbers from the back of a room. Turn them into simple charts.
M: I'll do that. Some of the questions at the end were difficult.
W: The one about cost?
M: Yes. I didn't have the figures.
W: There's nothing wrong with saying so. What I'd avoid is guessing. Just say you haven't examined that yet and offer to find out.
M: The department conference is on the twentieth. Should I present the same talk there?
W: The same topic, but shorter. You'll only have twelve minutes instead of twenty. Practise it aloud with a clock, at least three times.
M: Could I practise it with you once?
W: I'm away next week. Send me the new slides by Friday and we can meet on the Monday after I get back.
""", [
        q("What did the teacher like most about the presentation?", "The way it began", "The number of examples", "The tables of data", "The answers to questions",
          "“Your opening was excellent” – mở đầu bằng ảnh con phố sau lũ."),
        q("What is the teacher's main advice about the middle section?", "Focus on examples linked to his own study", "Add more information about other cities", "Move it to the beginning of the talk", "Remove all the examples",
          "Cô khuyên chọn hai ví dụ liên quan trực tiếp đến nghiên cứu, phần còn lại để trong báo cáo."),
        q("What should the student do if he cannot answer a question?", "Admit it and offer to find out", "Make a sensible guess", "Ask his teacher to answer it for him", "Move on without replying",
          "“Just say you haven't examined that yet and offer to find out.”"),
        q("How will the conference talk be different?", "It will be shorter", "It will be on a new topic", "It will have no slides", "It will be given with a partner",
          "Cùng chủ đề nhưng chỉ có 12 phút thay vì 20."),
    ]),
]

PART3 = [
    clip("Talk 1: Why we forget", """
W: Today I want to talk about something we all complain about, which is forgetting. Most people think of memory as a kind of video recording, and of forgetting as a fault in the machine. Both ideas are mistaken.
W: In the eighteen eighties, a German researcher called Hermann Ebbinghaus tested his own memory. He learned lists of meaningless syllables and then measured how much he could remember after different periods. He found that forgetting is very fast at first. Much of the material was gone within a day. After that, the loss continued far more slowly. This pattern is usually called the forgetting curve.
W: Now, why should this happen? One explanation is that memories simply fade if they are not used. A second, which has strong support, is interference. New information competes with old information. If you park in the same car park every day, it is hard to remember where you left your car last Tuesday, because all those memories look alike. A third explanation is that the memory is still there but you cannot reach it. You have probably had a name on the tip of your tongue. Give you the first letter, and suddenly it comes back.
W: Is forgetting always bad? I would argue that it is not. A mind that kept every detail would find it difficult to see general patterns. Forgetting the colour of each chair you have ever sat on helps you to understand what a chair is.
W: So what does this mean for you as students? Reading your notes five times on the night before an exam feels productive, because the words become familiar. But familiarity is not the same as memory. It is much more effective to close the book and try to recall the ideas, even if you make mistakes, and to do this several times with gaps of a few days between. Psychologists call these two techniques retrieval practice and spacing. They feel harder, and that is precisely why they work. Next week we will look at the role of sleep.
""", [
        q("What is the main purpose of the talk?", "To explain why people forget and how students can use this knowledge", "To describe the life of a German researcher", "To show that human memory works in much the same way as a video recording does", "To compare the memories of young and old people",
          "Bài giảng giải thích nguyên nhân quên rồi rút ra cách học hiệu quả."),
        q("What did Ebbinghaus discover?", "Most forgetting happens soon after learning", "People forget at a steady speed", "Words with a clear meaning are forgotten the fastest", "Nothing is forgotten after one day",
          "“Forgetting is very fast at first… After that, the loss continued far more slowly.”"),
        q("Why does the speaker mention parking a car?", "To illustrate how similar memories interfere with each other", "To show that memories fade with age", "To explain how being given a first letter can help people to recall names", "To give an example of a video recording",
          "Ví dụ bãi đỗ xe minh hoạ cho “interference”: các ký ức giống nhau cạnh tranh nhau."),
        q("What is the speaker's view of forgetting?", "It can help people recognise general patterns", "It is always a sign of a weak mind", "It should be prevented as far as possible", "It only affects unimportant facts",
          "Người nói cho rằng quên không phải lúc nào cũng xấu; bỏ chi tiết giúp hiểu khái niệm chung."),
        q("Which study method does the speaker recommend?", "Trying to recall ideas several times over a number of days", "Reading notes repeatedly the night before", "Copying notes out neatly once", "Studying a single subject for many hours without breaks",
          "Đó là “retrieval practice and spacing”: gấp sách tự nhớ lại, giãn cách vài ngày."),
    ]),
    clip("Talk 2: Trees in the city", """
M: Good evening. I've been asked to speak about trees in cities, and I'd like to begin with temperature. On a hot afternoon, a street with no shade can be several degrees warmer than a park nearby. Concrete and asphalt absorb heat during the day and release it at night, so the city never really cools down. Trees interrupt this in two ways. Their leaves block sunlight before it reaches the ground, and they release water into the air, which lowers the temperature around them.
M: Trees also slow down rainwater. In a heavy storm, some of the rain is held on the leaves, and the soil around the roots takes in more of it. That reduces the pressure on drains.
M: You might conclude that a city should simply plant as many trees as possible. I wish it were that easy. Many planting campaigns announce impressive numbers, but a large share of the young trees die within a few years. They are planted in small holes surrounded by hard surfaces, nobody waters them in the dry season, and their roots have nowhere to go. In my view, a city should be judged not by how many trees it plants but by how many are still alive ten years later.
M: The choice of species matters as well. Planting a single kind of tree along every road looks tidy, but if a disease arrives, you may lose all of them at once. A mixture is much safer. Some fruit trees create problems with falling fruit, and species with weak branches can be dangerous in a typhoon.
M: Finally, there is the question of fairness. In many cities, wealthy districts are green and poorer districts have very little shade, although people there are less likely to have air conditioning. So the first new trees should go where the need is greatest, not where it is easiest to plant them. And local residents should be involved from the start, because people protect what they feel is theirs.
""", [
        q("According to the speaker, why do cities stay warm at night?", "Hard surfaces release the heat they absorbed during the day", "Trees give off warm air after sunset", "Air conditioners are used more at night", "Parks prevent the wind from moving",
          "Bê tông và nhựa đường hấp thụ nhiệt ban ngày rồi toả ra ban đêm."),
        q("How do trees help during heavy storms?", "They reduce the amount of water going into drains quickly", "They stop rain from reaching the ground at all", "They protect buildings from strong winds", "They clean the water before it enters rivers",
          "Lá giữ một phần nước, đất quanh rễ thấm thêm, giảm áp lực cho cống."),
        q("How does the speaker think tree planting should be judged?", "By the number of trees that survive in the long term", "By the total number of new trees planted every single year", "By the amount of money spent", "By how quickly the trees grow",
          "“…by how many are still alive ten years later.”"),
        q("Why does the speaker recommend planting a mixture of species?", "One disease would be less likely to destroy them all", "Mixed streets look more attractive", "Different trees need less water", "It makes fruit collection easier",
          "Nếu chỉ trồng một loài, một dịch bệnh có thể làm chết tất cả."),
        q("Where does the speaker say new trees should be planted first?", "In areas where people need shade most", "In districts where planting is easiest", "Along roads in wealthy areas", "Around government buildings",
          "“The first new trees should go where the need is greatest.”"),
    ]),
    clip("Talk 3: The story of the refrigerator", """
W: In this session of our course on everyday technology, we turn to an object so ordinary that we hardly notice it: the refrigerator. Before it existed, keeping food fresh was a daily struggle. People salted fish, dried fruit, smoked meat and made pickles. These methods worked, but they changed the taste of the food.
W: Cold was also used, but it had to be collected. In the nineteenth century there was a large international trade in natural ice. Blocks were cut from frozen lakes in North America, packed in sawdust, and shipped as far as India. A surprising amount survived the journey.
W: Machines that could produce cold were developed during the same century. The principle is that a liquid absorbs heat when it turns into gas. A refrigerator does not add cold to the food. It takes heat out of the inside and releases it into the room, which is why the back of the machine feels warm. Early machines were large and were used mainly by breweries and meat companies. Some of the gases they used were poisonous, so keeping one in a kitchen was not attractive.
W: Home refrigerators became common in the United States between the nineteen twenties and the nineteen fifties, as safer substances were introduced and electricity reached more households. Later, scientists discovered that some of those safer substances damaged the ozone layer, and they had to be replaced again. That is a useful reminder that a solution can bring its own problem.
W: The social effects were enormous. Families no longer had to shop every day. Fresh milk and vegetables could travel long distances, which improved many diets. Supermarkets grew, and so did the size of our weekly shopping. There is a less welcome side too. Because food lasts longer, we often buy more than we can eat, and then we discover it weeks later at the back of the shelf. For your assignment, choose one other household object and trace how it changed daily life.
""", [
        q("What disadvantage of traditional preservation does the speaker mention?", "It altered the flavour of food", "It was too expensive for most families", "It could only be used for fish", "It did not work in hot countries",
          "“These methods worked, but they changed the taste of the food.”"),
        q("What does the speaker say about the nineteenth-century ice trade?", "Ice could be transported over very long distances", "Ice was produced by machines in India", "Most of the ice had melted long before it reached its buyers", "It was limited to North America",
          "Băng cắt từ hồ ở Bắc Mỹ được chở đến tận Ấn Độ, và còn lại khá nhiều."),
        q("Why does the back of a refrigerator feel warm?", "Heat removed from inside is released there", "The machine pumps in cold air and hot air one after the other", "Electric lights are fitted behind it", "Poisonous gases react with the air",
          "Tủ lạnh lấy nhiệt bên trong và thải ra phòng."),
        q("Why does the speaker mention the ozone layer?", "To show that a solution may create a new problem", "To explain why early machines were large", "To argue that modern refrigerators ought to be banned entirely", "To show how electricity reached homes",
          "Người nói gọi đó là lời nhắc rằng “a solution can bring its own problem”."),
        q("What negative effect of refrigerators is described?", "People often buy more food than they eat", "People eat fewer vegetables", "Small shops have to open every day", "Milk cannot travel long distances",
          "Vì thức ăn để được lâu, người ta mua nhiều hơn mức ăn hết."),
    ]),
]

READING = [
    passage("A Market That Moves With the Water", "B1", """
Before sunrise, the river near Can Tho is already busy. Small boats loaded with pineapples, pumpkins and sweet potatoes gather in the wide part of the channel, and buyers move slowly between them. This is Cai Rang, one of the best-known floating markets of the Mekong Delta. For generations, the river was the easiest road in a region cut by thousands of canals, so it made sense to buy and sell where the boats already were.

The market has its own language. A seller does not need to shout, because each boat carries a tall bamboo pole with samples of the goods tied to the top. A buyer can see from a distance which boat has cabbages and which has mangoes. Most of the large boats are wholesalers. They stay in the market for several days, until their cargo is sold, and many families sleep, cook and even keep potted plants on board.

Around the wholesalers, smaller boats serve a different purpose. Some carry bowls of noodle soup or glasses of iced coffee to traders who cannot leave their goods. Others take visitors on tours. Balancing a pot of hot broth while the water rocks the boat requires real skill, and watching these cooks has become an attraction in its own right.

In recent decades, however, the market has faced serious competition. New roads and bridges have made it faster and cheaper to move farm products by truck. Supermarkets have opened in the towns, and many young people from trading families prefer jobs on land, where the income is more regular and the children can attend school without difficulty. As a result, the number of trading boats has fallen considerably.

Local authorities regard the market as part of the region's cultural heritage and have introduced measures to support it, including improvements to the river bank and help for boat owners. Tourism now provides an important source of income. Yet some researchers warn that tourism alone cannot keep the market alive. If the wholesalers disappear, they argue, what remains would be a performance rather than a market: visitors would be photographing one another in places where trade used to happen.

The question is not easy to answer. Nobody can reasonably ask families to continue a hard way of life simply because it is interesting to look at. On the other hand, a market that still helps farmers sell their crops has a future that a staged one does not. Some have suggested better storage, clean water and waste collection for the trading boats, so that working on the river becomes less difficult. Others propose linking the market with nearby orchards and craft villages, so that money from visitors reaches more households. Whatever the solution, it will need to treat the traders not as part of the scenery but as people running businesses.
""", [
        q("What is the passage mainly about?", "A traditional river market and the pressures on its future", "How to travel around the Mekong Delta by boat", "The farming methods used to grow fruit near Can Tho", "Why supermarkets are better than traditional markets",
          "Bài giới thiệu chợ nổi Cái Răng rồi bàn về những sức ép đối với tương lai của chợ."),
        q("Why did trading on the river develop?", "Waterways were the most convenient means of transport", "Farmers were not allowed to sell their produce anywhere on land", "River water kept the vegetables fresh", "There were no buyers in the towns",
          "Đoạn 1: “the river was the easiest road in a region cut by thousands of canals”."),
        q("What is the purpose of the bamboo poles?", "To show what each boat is selling", "To tie boats to one another", "To measure the depth of the water", "To call buyers with a sound",
          "Trên đầu sào treo hàng mẫu để người mua nhìn từ xa."),
        q("The word “cargo” in paragraph 2 is closest in meaning to", "goods carried on a boat", "money earned from sales", "members of a family", "equipment for cooking",
          "“until their cargo is sold” – hàng hoá chở trên thuyền."),
        q("What does the passage say about the smaller boats?", "Some of them provide food and drink to traders", "They sell goods in larger amounts than the big boats", "They stay in the market for several days", "They are used only by tourists",
          "Đoạn 3: một số thuyền nhỏ mang bún, cà phê đến cho người buôn."),
        q("Which of the following is NOT mentioned as a reason for the decline of the market?", "Water pollution has destroyed the crops", "Goods can be moved more cheaply by truck", "Supermarkets have opened in towns", "Young people prefer work with a regular income",
          "Đoạn 4 nêu xe tải, siêu thị, người trẻ chuyển lên bờ; không nói ô nhiễm làm hỏng mùa màng."),
        q("The word “they” in paragraph 5 refers to", "some researchers", "local authorities", "boat owners", "visitors",
          "“some researchers warn… they argue” – they chỉ các nhà nghiên cứu."),
        q("What do the researchers mean by “a performance rather than a market”?", "The market would exist mainly for show, without real trade", "Traders would put on songs and dances to entertain the visitors", "The market would become much larger", "Boats would be judged in competitions",
          "Nếu người bán sỉ biến mất, chỉ còn cảnh để khách chụp ảnh nơi từng có buôn bán."),
        q("What can be inferred about the writer's attitude?", "Any solution should take the traders' real needs into account", "The market should be closed as soon as possible", "Tourism is certain to solve the problem", "Trading families have a duty to carry on living and working on the river",
          "Câu cuối: phải coi người buôn là người đang kinh doanh, không phải một phần của phong cảnh."),
        q("Which idea is proposed to help money from visitors reach more households?", "Connecting the market with orchards and craft villages", "Charging an entrance fee to the river", "Building a supermarket beside the market", "Replacing small boats with large ones",
          "Đoạn cuối: liên kết chợ với vườn trái cây và làng nghề."),
    ]),
    passage("The Price of Being Always Available", "B2", """
Not long ago, leaving the office usually meant leaving work behind. A telephone call in the evening suggested an emergency. Today the same pocket-sized device holds family photographs, train tickets and a steady stream of messages from colleagues. The boundary between working time and private time has not vanished, but it has become something each person is expected to defend.

Supporters of constant connection point to real advantages. A parent can leave at four to collect a child and finish a report after dinner. A team spread across three countries can solve a problem without waiting for everyone to be at a desk. For many employees, this flexibility is worth a great deal, and they would not willingly give it up.

The difficulty is that flexibility easily turns into expectation. When one manager answers messages at midnight, others may conclude that they should do the same, even if no rule requires it. Researchers who study recovery from work have found that what matters is not only the number of minutes spent replying but also the anticipation of having to reply. An evening during which a message might arrive at any moment is not fully restful, even when nothing arrives.

Some governments and companies have responded with what is often called a right to disconnect. France introduced a provision in 2017 requiring larger employers to negotiate with staff about the use of digital tools outside working hours. Elsewhere, individual firms have experimented with delaying the delivery of evening emails until the following morning. These measures send a useful signal, but they are blunt instruments. A rule that blocks all messages after six may frustrate precisely the workers who chose to shift their hours.

A more promising approach, in my view, is for teams to agree on a few plain conventions. Which channel is used for genuine emergencies? How quickly is an ordinary message expected to be answered? May someone write late at night on the understanding that no reply is due until morning? Such agreements cost nothing, yet they remove the guesswork that causes much of the strain. They also oblige managers to say openly what they expect, instead of letting their own habits speak for them.

Individuals are not powerless either. Turning off notifications, keeping the phone out of the bedroom and setting a fixed time to check messages can all help. It would be a mistake, however, to treat the problem purely as one of personal discipline. Advising an exhausted junior employee to ignore the boss is rather like advising a swimmer to ignore the current. The people with the most power to change the pattern are those who set it.

Technology made it possible to reach anyone at any time. It did not oblige us to do so. That decision remains a human one, and it is worth making deliberately.
""", [
        q("What is the writer's main argument?", "Teams and managers should set clear expectations about messages outside work", "Smartphones should be banned from offices", "The problem of constant connection can only be solved by each individual showing more discipline", "Flexible working has brought no benefits",
          "Tác giả cho rằng cách hứa hẹn nhất là các nhóm thống nhất quy ước, và người có quyền phải thay đổi."),
        q("In paragraph 1, the writer says that an evening telephone call used to", "indicate that something urgent had happened", "be a normal part of office work", "be made mainly to family members", "cost too much for most companies",
          "“A telephone call in the evening suggested an emergency.”"),
        q("Why does the writer mention a parent leaving at four?", "To give an example of a benefit of flexibility", "To show that parents work less than others", "To criticise companies that close early", "To explain why reports are so often handed in after the deadline",
          "Đoạn 2 nêu lợi ích thật của việc luôn kết nối."),
        q("What have researchers found about recovery from work?", "Expecting a message can disturb rest even if none arrives", "Only the time spent replying matters", "People rest much better when they reply to every message at once", "Messages at midnight have no effect",
          "Đoạn 3: sự chờ đợi phải trả lời cũng quan trọng."),
        q("The French measure introduced in 2017 requires larger employers to", "discuss the use of digital tools with staff", "switch off email servers at night", "pay extra for every evening message", "forbid flexible working hours",
          "“…to negotiate with staff about the use of digital tools outside working hours.”"),
        q("The phrase “blunt instruments” in paragraph 4 suggests that the measures are", "not precise enough to suit every situation", "dangerous to employees' health", "too expensive to introduce", "clearly against the law",
          "Câu sau giải thích: chặn tất cả sau 6 giờ có thể gây khó cho người đã chọn đổi giờ làm."),
        q("Which question is NOT suggested as something a team should agree on?", "How much each person should be paid for late replies", "Which channel should be used for emergencies", "How soon an ordinary message should be answered", "Whether late messages can wait until morning for a reply",
          "Đoạn 5 có ba câu hỏi; không câu nào về tiền lương."),
        q("The word “They” in “They also oblige managers” refers to", "agreements", "notifications", "emergencies", "habits",
          "“Such agreements cost nothing… They also oblige managers…”"),
        q("Why does the writer compare a junior employee to a swimmer?", "To show that individuals cannot easily resist pressure from above", "To suggest that exercise reduces stress", "To argue that young workers lack discipline", "To show that rules are unnecessary",
          "Khuyên nhân viên mới phớt lờ sếp cũng như khuyên người bơi phớt lờ dòng nước."),
        q("The writer's attitude towards a strict ban on messages after six is", "doubtful", "enthusiastic", "indifferent", "amused",
          "Tác giả gọi đó là công cụ thô, có thể gây bực cho chính người muốn làm lệch giờ."),
    ]),
    passage("Learning From Termites", "B2", """
Architects in hot climates face a stubborn problem. Large buildings collect heat from the sun, from machines and from the people inside them, and the usual remedy is air conditioning. It is effective, but it consumes a great deal of electricity and releases waste heat into streets that are already warm. Some designers have therefore looked for ideas in an unlikely place: the mounds built by termites.

Certain African and Asian termites construct towers of soil that may rise several metres above the ground. Below them lives a colony of enormous size, which cultivates a fungus for food and produces considerable heat and carbon dioxide. For a long time it was widely believed that the mound worked like a chimney, with warm air rising out of the top and drawing cooler air in at the base, so that the temperature inside stayed almost constant.

This explanation inspired a well-known office and shopping complex, the Eastgate Centre in Harare, Zimbabwe, which opened in the 1990s. The architect, Mick Pearce, working with engineers, designed a building with heavy walls that soak up heat during the day. At night, fans draw cool air through spaces beneath the floors, lowering the temperature of the structure before the next morning. Tall chimneys help to carry warm air away. The building uses far less energy for cooling than conventional ones of a similar size.

Later research complicated the story. Scientists who measured air movement inside real mounds found that temperatures were not as steady as had been assumed; they tended to follow the temperature of the surrounding soil. The main job of the mound appears to be the exchange of gases. The thin outer walls warm and cool with the movement of the sun, and this daily cycle pushes air around the internal channels, allowing carbon dioxide to escape through tiny pores. In other words, the mound behaves less like a chimney and more like a lung.

Does this mean that the Eastgate Centre was a mistake? Hardly. The building performs well because its design suits the local climate, where nights are considerably cooler than days. An imperfect understanding of nature led to a sound piece of engineering. Nevertheless, the episode carries a warning for the growing field of biomimicry, the practice of copying solutions found in living things. It is tempting to admire a natural structure, guess how it works, and then claim its authority for a design. A termite mound was not built to keep office workers comfortable, and what serves an insect colony may not serve a human one.

The newer findings also open fresh possibilities. If porous walls can use daily temperature changes to move air, future buildings might be ventilated partly through their surfaces, with little mechanical help. Early experiments with printed materials are under way, although nobody yet knows whether the idea can be applied at the scale of a tower block, or in humid places where the nights bring little relief.
""", [
        q("What is the best title for the passage?", "What termite mounds can and cannot teach architects", "How termites grow their food", "The long history of air conditioning in African office buildings", "Why natural designs always succeed",
          "Bài nói về bài học từ gò mối, cả giá trị lẫn giới hạn."),
        q("Which problem with air conditioning is mentioned?", "It adds heat to the streets outside", "It cannot cool large buildings", "It produces carbon dioxide inside offices", "It only works at night",
          "Đoạn 1: tốn điện và xả nhiệt thải ra đường phố."),
        q("The word “cultivates” in paragraph 2 is closest in meaning to", "grows", "avoids", "destroys", "discovers",
          "Tổ mối “cultivates a fungus for food” – nuôi trồng nấm."),
        q("According to the earlier explanation, the mound", "let warm air leave from the top while cool air entered below", "kept heat in with very thick walls", "used underground water to cool the air", "opened and closed its entrances according to the season of the year",
          "Giả thuyết “chimney”: khí nóng thoát lên trên, hút khí mát vào từ chân."),
        q("How is the Eastgate Centre cooled at night?", "Fans bring cool air through spaces under the floors", "Water is sprayed on the outer walls", "Windows are opened by the office workers", "Air conditioners run at low power",
          "Đoạn 3: quạt hút khí mát qua khoảng trống dưới sàn."),
        q("What did later research show about real mounds?", "Their main function seems to be exchanging gases", "The temperature deep inside them never changes at all", "They have no internal channels", "They are cooled by the fungus",
          "Đoạn 4: “The main job of the mound appears to be the exchange of gases.”"),
        q("The word “they” in paragraph 4 (“they tended to follow”) refers to", "temperatures", "scientists", "real mounds", "gases",
          "“temperatures were not as steady as had been assumed; they tended to follow…”"),
        q("Why does the writer say the Eastgate Centre was not a mistake?", "Its design works well in the local climate", "It copied termite mounds exactly", "It was cheaper to build than other centres", "Scientists later confirmed the chimney theory",
          "Công trình hoạt động tốt vì phù hợp khí hậu đêm mát hơn ngày nhiều."),
        q("What warning about biomimicry does the writer give?", "Designers may rely on guesses about how natural structures work", "Engineers should never try to study or borrow ideas from living things", "Copying nature always costs more energy", "Insects may damage buildings made of soil",
          "Dễ ngưỡng mộ cấu trúc tự nhiên, đoán cách nó hoạt động rồi viện dẫn nó."),
        q("What can be inferred about ventilating buildings through porous walls?", "Its usefulness in humid climates is still uncertain", "It is already common in tower blocks", "It requires more machinery than ordinary ventilation", "It was first used at the Eastgate Centre",
          "Đoạn cuối: chưa ai biết có áp dụng được ở nơi ẩm, đêm không mát."),
    ]),
    passage("Can Numbers Tell Us What a School Is Worth?", "C1", """
Few reforms sound as reasonable as the demand that public institutions demonstrate results. If money is spent on schools, citizens are entitled to know whether children are learning. Standardised tests appear to answer the question with admirable economy: the same tasks, marked in the same way, yield figures that can be compared across classrooms, districts and even countries. Before such measures existed, a failing school might go unnoticed for years, protected by the confidence of those who ran it and the silence of those it served.

The case for measurement should not be dismissed. Teachers' judgements, however conscientious, are vulnerable to expectation; a quiet child from a poor home may be underestimated in ways that an anonymous test would expose. Published results can also direct resources towards places that need them. Opponents who reject all testing are, in effect, asking the public to take quality on trust.

The trouble begins when an indicator designed to inform becomes a target with consequences. An observation associated with the economist Charles Goodhart, and later sharpened by others, holds that a measure which becomes a target ceases to be a good measure. Where salaries, reputations or survival depend on scores, schools have every incentive to raise the number rather than the thing the number was meant to represent. Lessons narrow to what will be examined. Music and discussion quietly lose their place in the timetable. Pupils just below a pass mark receive lavish attention, while those far above or hopelessly below it receive little. None of this requires dishonesty. It is the predictable behaviour of sensible people responding to the rules they have been given.

There is a subtler cost. What can be counted readily is not necessarily what matters most. The capacity to persist with a difficult question, to change one's mind in the face of evidence, or to work with someone one dislikes resists measurement on a two-hour paper. It does not follow that these qualities are imaginary, yet systems that reward only the visible tend, over time, to treat them as optional.

One response is to measure more things. This has its appeal, but a longer list of indicators may simply produce a longer list of targets to be managed, along with more forms to complete. A better response concerns the use made of the figures. A doctor does not discard a thermometer because temperature is an incomplete account of health; neither does she prescribe treatment on that reading alone. Scores might similarly prompt questions, sending experienced inspectors into a school to find out why results have changed, instead of delivering verdicts automatically. Testing a sample of pupils rather than all of them would also reveal national trends while weakening the temptation to drill individuals.

Such arrangements are slower and less dramatic than a league table. They require us to accept that judgement cannot be removed from the evaluation of human work, only relocated. The person who designed the test, chose the pass mark and decided what would be reported has already exercised it. Pretending otherwise does not make a system objective; it merely makes its assumptions harder to see.
""", [
        q("What is the writer's overall position on standardised tests?", "They are useful evidence but should not decide matters by themselves", "They should be abolished because they are unfair", "They are the only objective way to judge schools", "They should be taken far more frequently by every pupil in every school subject",
          "Tác giả ủng hộ đo lường nhưng cho rằng điểm số nên gợi câu hỏi, không tự động phán quyết."),
        q("According to paragraph 1, one benefit of standardised tests is that they", "allow results to be compared across different places", "remove the need for public spending", "give teachers more confidence", "prevent schools from ever failing",
          "Cùng đề, cùng cách chấm tạo số liệu so sánh được."),
        q("The word “conscientious” in paragraph 2 is closest in meaning to", "careful and honest", "quick and confident", "strict and unfriendly", "young and inexperienced",
          "“however conscientious” – dù tận tâm, cẩn thận đến đâu."),
        q("Why does the writer mention “a quiet child from a poor home”?", "To show that tests can correct unfair expectations", "To argue that poor children dislike tests", "To show that teachers are dishonest", "To explain why some schools in poor areas receive much less money",
          "Bài kiểm tra ẩn danh có thể phát hiện việc đánh giá thấp do định kiến."),
        q("The observation associated with Goodhart suggests that", "attaching rewards to a measure weakens its accuracy", "economists understand how schools work better than teachers do", "targets are necessary for good measurement", "numbers become more reliable over time",
          "Khi thước đo trở thành mục tiêu, nó không còn là thước đo tốt."),
        q("Which consequence of high-stakes testing is NOT mentioned?", "Teachers leave the profession in large numbers", "Some subjects receive less time", "Pupils near the pass mark receive extra help", "Lessons concentrate on examined content",
          "Đoạn 3 không nói đến việc giáo viên bỏ nghề."),
        q("What does the writer mean by “None of this requires dishonesty”?", "Harmful effects can occur even when people follow the rules", "Cheating never happens in schools", "Teachers should be trusted to mark tests", "Honest schools get the best scores",
          "Đó là hành vi dễ đoán của người hợp lý phản ứng với quy tắc."),
        q("What is the writer's concern about measuring more things?", "It may just create more targets and paperwork", "It would be impossible to train enough inspectors to collect them", "Pupils would have no time to play", "National trends would be hidden",
          "Danh sách chỉ số dài hơn = nhiều mục tiêu hơn, nhiều biểu mẫu hơn."),
        q("The comparison with a doctor and a thermometer illustrates that", "a single measure is helpful but incomplete", "schools should check pupils' health", "experts should not use instruments", "test results have no meaning at all unless action follows them",
          "Bác sĩ không vứt nhiệt kế, cũng không kê đơn chỉ dựa vào nó."),
        q("In the final paragraph, “it” in “has already exercised it” refers to", "judgement", "the test", "the pass mark", "the league table",
          "Người thiết kế đề, chọn điểm đạt… đã sử dụng sự phán đoán (judgement)."),
    ]),
]

WRITING = {
    "task1": {
        "prompt": "You have received an email from your English friend, Sam. Read part of the email below.\n\n“I'm coming to your city for three days next month and I can't wait to see you! Where do you think I should stay? What is the weather like at that time of year? And could you suggest one place that we should visit together?”\n\nWrite an email to Sam, answering the questions.",
        "points": ["Gợi ý nơi ở và lý do", "Mô tả thời tiết và đồ nên mang", "Đề xuất một địa điểm đi cùng nhau", "Giọng thân mật, có mở đầu và kết thư"],
        "sample": "Hi Sam,\n\nIt was great to hear from you, and I'm thrilled that you're coming next month!\n\nAs for accommodation, I'd suggest a homestay near West Lake. It's cheaper than a hotel, the owners are usually very helpful, and it's only ten minutes from my house, so we can meet easily.\n\nThe weather should be lovely. It's usually dry and cool at that time of year, around twenty degrees, although the evenings can be chilly. Bring a light jacket and comfortable shoes, because we'll do a lot of walking.\n\nThere's one place I'd really like to show you: the Temple of Literature. It was Vietnam's first national university, and its quiet courtyards are beautiful. Afterwards, we could try some egg coffee in a little café nearby that I love.\n\nLet me know what time your flight arrives, and I'll come and pick you up.\n\nSee you soon,\nAn",
    },
    "task2": {
        "prompt": "Some people believe that university students should be required to do volunteer work before they graduate. Others think that volunteering should always be a free choice.\n\nDiscuss both views and give your own opinion. Use specific reasons and examples.",
        "points": ["Mở bài: diễn đạt lại đề và nêu quan điểm", "Thân bài 1: lý do ủng hộ bắt buộc", "Thân bài 2: lý do ủng hộ tự nguyện", "Kết luận rõ ràng, có ví dụ cụ thể"],
        "sample": "Universities are increasingly expected to prepare students for life as well as for work, and volunteering is often mentioned as a way of doing so. While there are good arguments for making it compulsory, I believe universities should encourage it strongly rather than force it.\n\nThose who favour a requirement argue that many students would never try volunteering without a push. A first-year student who spends every weekend studying or playing games may discover, after a term of teaching children in a rural area, that he enjoys working with people. Such experience also develops communication, patience and teamwork, which employers value. Furthermore, local communities would benefit from a steady supply of help.\n\nOn the other hand, supporters of free choice point out that help given unwillingly is often poor help. A student who only wants a signature on a form may arrive late, show little interest and even disappoint the people he is supposed to serve. Compulsory service would also be unfair to students who already work in the evenings to pay their fees or who care for relatives at home. For them, another obligation could seriously damage their studies.\n\nIn my view, the better solution is to reward volunteering instead of demanding it. Universities could offer academic credit, record it on graduation certificates and provide a wide range of projects, from repairing computers for schools to translating for hospitals. Students would then be able to choose work that matches their skills and timetable.\n\nIn conclusion, although required service would introduce more young people to community work, its value depends on genuine willingness. Good opportunities and fair recognition are likely to achieve more than a rule.",
    },
}

SPEAKING = {
    "part1": [
        {"topic": "Your hometown", "qs": ["Where is your hometown?", "What do you like most about it?", "How has it changed in recent years?"]},
        {"topic": "Free time", "qs": ["What do you usually do in your free time?", "Do you prefer spending free time alone or with others? Why?", "Is there a new hobby you would like to try?"]},
    ],
    "part1_sample": "My hometown is Nam Dinh, a fairly small city about ninety kilometres south of Hanoi. What I like most about it is the slow pace of life: people have time to chat, and the food is excellent and cheap. It has changed quite a lot recently. There are new roads and shopping centres, which are convenient, although I miss some of the old houses.",
    "part2": {
        "situation": "A group of your classmates wants to celebrate the end of the school year. Three activities are suggested: a picnic in a national park, a dinner at a restaurant, and a karaoke party. Which do you think is the best choice?",
        "options": ["A picnic in a national park", "A dinner at a restaurant", "A karaoke party"],
        "sample": "Of the three, I would choose the picnic in a national park. The main reason is that everyone can take part in his or her own way: some people can play games, others can walk or simply talk. It also gives us a break from sitting indoors after weeks of exams, and if we bring food ourselves, it need not be expensive.\n\nA restaurant dinner is comfortable and easy to organise, but we would only be able to talk to the people sitting next to us, and it would be over in two hours. As for karaoke, it can be great fun, but not everybody enjoys singing, and a small noisy room makes conversation almost impossible. So although a picnic needs more planning and depends on the weather, I think it would give us the best memories.",
    },
    "part3": {
        "topic": "Reading books brings many benefits to young people.",
        "ideas": ["Widens knowledge", "Improves language ability", "Helps to reduce stress"],
        "follow": ["Why do some young people read less than before?", "Do you think electronic books will completely replace printed books?", "What can parents do to encourage children to read?"],
        "sample": "I agree that reading brings young people many benefits. First, it widens their knowledge. A book about history or science allows a teenager to travel far beyond the classroom. Second, it improves language ability: readers meet new words in context and gradually learn how good sentences are built, which helps their writing. Third, reading can reduce stress, because following a story takes our minds off daily worries in a calmer way than scrolling on a phone. I would add one idea of my own: novels help us to understand other people, since we see the world through a character's eyes.",
    },
}
