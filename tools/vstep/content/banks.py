"""Ngân hàng đề Viết và Nói luyện thêm (tự soạn, đúng dạng VSTEP bậc 3–5)."""


def mail(who, intro, quote, ask):
    return {"who": who, "prompt": f"{intro}\n\n“{quote}”\n\n{ask}"}


TASK1 = [
    mail("Thư thân mật · mời dự tiệc", "Your friend Jamie has invited you to a party, but you cannot go.", "I'm having a house-warming party on Saturday. Can you come? Is there anything you'd like me to cook? And when are you free to meet next?", "Write an email to Jamie, replying to the questions."),
    mail("Thư thân mật · khuyên chọn quà", "You have received a message from your friend Kim.", "My parents' wedding anniversary is next week and I have no idea what to give them. What do you suggest? Where can I buy it? How much should I spend?", "Write an email to Kim, giving your advice."),
    mail("Thư thân mật · kể chuyến đi", "Your pen friend Lucy has written to you.", "I heard you went on a trip last month. Where did you go? What did you enjoy most? Would you recommend it to me?", "Write an email to Lucy, telling her about the trip."),
    mail("Thư thân mật · sở thích mới", "Your friend Tom has sent you an email.", "I want to take up a new hobby but I'm very busy. What hobby do you have? How much time does it take? Do you think it would suit me?", "Write an email to Tom, answering his questions."),
    mail("Trang trọng · phàn nàn", "You bought a laptop from an online shop and it arrived with several problems.", "We hope you are enjoying your purchase. If there is any problem, please describe it and tell us what you would like us to do.", "Write an email to the customer service manager."),
    mail("Trang trọng · xin thông tin khoá học", "You have seen an advertisement for a summer course in photography.", "Places are limited. Contact Mr. Lee for details of dates, fees and accommodation.", "Write an email to Mr. Lee, asking for the information you need and saying why you are interested."),
    mail("Trang trọng · ứng tuyển tình nguyện", "A charity is looking for volunteers to help at a children's festival.", "Please tell us about your experience, the days you are available and why you want to help.", "Write an email to the organiser, Ms. Green."),
    mail("Trang trọng · xin nghỉ học", "You will miss two weeks of your evening class.", "Students who will be absent for more than one week should write to the course director, giving the reason and explaining how they will catch up.", "Write an email to the director, Dr. Ha."),
    mail("Trang trọng · góp ý thư viện", "Your university library is asking students for suggestions.", "What do you use the library for? What problems have you had? What one change would help you most?", "Write an email to the head librarian."),
    mail("Thư thân mật · xin lỗi", "You borrowed your friend Sara's camera and damaged it.", "Hi! Did you enjoy using the camera? I need it back on Friday for my cousin's wedding.", "Write an email to Sara, explaining what happened and suggesting a solution."),
    mail("Thư thân mật · mời ghé thăm", "Your English friend Ben has written to you.", "I might visit Vietnam at Tet. Is it a good time to come? What happens during the holiday? What should I bring as a present for your family?", "Write an email to Ben."),
    mail("Trang trọng · khách sạn", "You left a jacket in a hotel room.", "Thank you for staying with us. If you have any questions about your visit, please write to the front desk manager.", "Write an email describing the jacket and arranging how to get it back."),
]

TASK2 = [
    ("Công nghệ", "Smartphones have become a part of everyday life for teenagers. Do the advantages of this outweigh the disadvantages?"),
    ("Giáo dục", "Some people think that students should wear school uniforms. To what extent do you agree or disagree?"),
    ("Giáo dục", "Many young people take a part-time job while studying at university. What are the benefits and drawbacks?"),
    ("Môi trường", "Air pollution is a serious problem in many large cities. What are the causes, and what can be done to solve it?"),
    ("Sức khoẻ", "Fast food is increasingly popular among young people. Why is this happening, and what effects does it have?"),
    ("Xã hội", "In many countries, young people are leaving the countryside to live in cities. What problems does this cause, and how can they be solved?"),
    ("Công nghệ", "Online shopping is replacing shopping in stores. Is this a positive or a negative development?"),
    ("Du lịch", "Tourism brings money to many places, but it can also damage them. Discuss both sides and give your opinion."),
    ("Văn hoá", "Some traditional festivals are disappearing. Is it important to keep them? Why or why not?"),
    ("Công việc", "Some people prefer to work for a large company, while others prefer to start their own business. Discuss both views and give your opinion."),
    ("Giáo dục", "Some believe that university education should be free for everyone. To what extent do you agree?"),
    ("Gia đình", "In many families today, both parents work full time. How does this affect children?"),
    ("Công nghệ", "Artificial intelligence tools are now used by many students to do homework. What are the advantages and disadvantages?"),
    ("Giao thông", "The number of private vehicles is growing quickly. What problems does this create, and what solutions can you suggest?"),
    ("Truyền thông", "Young people often follow the lifestyles of celebrities. Is this a good or a bad thing?"),
    ("Môi trường", "Individuals can do little to protect the environment; only governments and companies can. To what extent do you agree?"),
]

PART1 = [
    ("Family", ["How many people are there in your family?", "Who are you closest to? Why?", "What do you usually do together at weekends?"]),
    ("Sports", ["Do you play any sports?", "Which sport is popular in your country?", "Do you prefer watching or playing sports?"]),
    ("Music", ["What kind of music do you like?", "When do you usually listen to music?", "Would you like to learn a musical instrument?"]),
    ("Reading", ["Do you enjoy reading?", "What was the last book or article you read?", "Do you prefer paper or screens?"]),
    ("Holidays", ["Where did you go on your last holiday?", "Do you prefer the sea or the mountains?", "Who do you like to travel with?"]),
    ("Shopping", ["How often do you go shopping?", "Do you prefer shopping online or in shops?", "What did you buy recently?"]),
    ("Friends", ["How did you meet your best friend?", "What do you like doing with your friends?", "Is it easy for you to make new friends?"]),
    ("Daily routine", ["What time do you usually get up?", "Which part of the day do you like best?", "What would you change about your routine?"]),
]


def p2(situation, *options):
    return {"situation": situation, "options": list(options)}


PART2 = [
    p2("Your class wants to raise money for a charity. Which activity would be the best?", "Selling home-made food", "Organising a music show", "Collecting and selling old books"),
    p2("Your friend has a new job twelve kilometres from home. How should she travel to work?", "By motorbike", "By bus", "By electric bicycle"),
    p2("A company wants to reward its best employee. Which reward is the most suitable?", "A cash bonus", "An extra week of holiday", "A training course abroad"),
    p2("Your town has money to build one new facility. Which should it choose?", "A public library", "A swimming pool", "A cultural centre"),
    p2("A foreign visitor has one free day in your city. What would you recommend?", "A visit to a museum", "A food tour", "A boat trip"),
    p2("Your cousin feels stressed before exams. What should he do to relax?", "Play a sport", "Watch films", "Go to the countryside"),
    p2("You want to give your teacher a present on Teachers' Day. Which is best?", "Flowers", "A card made by the class", "A useful book"),
    p2("Your family is deciding where to celebrate Grandmother's birthday.", "At home", "At a restaurant", "At a resort"),
    p2("Your friend wants to improve her health. Which option would you suggest?", "Joining a gym", "Running in the park", "Following exercise videos at home"),
    p2("A student needs somewhere to live near university. Which is best?", "A dormitory", "A rented room", "A relative's house"),
]


def p3(topic, ideas, follow):
    return {"topic": topic, "ideas": ideas, "follow": follow}


PART3 = [
    p3("Travelling is a good way to learn.", ["Learn about cultures", "Practise languages", "Become more independent"], ["Can people learn about other countries without travelling?", "What problems can tourists cause?", "Should schools organise study trips?"]),
    p3("Playing team sports is good for children.", ["Stay healthy", "Learn to cooperate", "Make friends"], ["Should sport be compulsory at school?", "Is competition always good for children?", "Why do some children dislike sport?"]),
    p3("Social media has changed the way people communicate.", ["Faster contact", "Less face-to-face talk", "Easier to share ideas"], ["How can people use social media safely?", "Should children have social media accounts?", "Do you think letters will disappear?"]),
    p3("Protecting the environment starts at home.", ["Save water and electricity", "Reduce waste", "Teach children"], ["What can schools do to help?", "Why do some people not care about the environment?", "Should plastic bags be banned?"]),
    p3("Having a part-time job is useful for students.", ["Earn money", "Gain experience", "Manage time"], ["What jobs suit students best?", "Can a job harm a student's studies?", "Should universities help students find jobs?"]),
    p3("Living in a big city has many advantages.", ["More job opportunities", "Better services", "More entertainment"], ["What are the disadvantages?", "Would you like to live in the countryside one day?", "How can cities be made more pleasant?"]),
    p3("Cooking is an important life skill.", ["Eat more healthily", "Save money", "Share time with family"], ["Should cooking be taught at school?", "Why is food delivery so popular?", "Do men and women cook equally in your family?"]),
    p3("Learning online can be as effective as learning in class.", ["Flexible time", "Cheaper", "Many resources"], ["What makes online learners give up?", "Will teachers still be needed in the future?", "Which subjects are hard to learn online?"]),
]
