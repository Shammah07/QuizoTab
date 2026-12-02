// Chapter, duration in seconds, title, on-screen explanation, optional introduction, Kiswahili caption, captures.
export const story = [
  ["Introduction",5,"Make knowledge competitive.","Make engagement meaningful.","QuizoTab brings live quizzes and professionally scored tournaments to schools, workplaces and communities.","QuizoTab huunganisha chemsha bongo za moja kwa moja na mashindano yenye alama rasmi kwa shule, maeneo ya kazi na jamii.",[]],
  ["Getting started",4,"Choose your activity","From the homepage, open Host to create an activity or join a live quiz by PIN.","","Kutoka ukurasa wa mwanzo, chagua Host kuanzisha shughuli au ingia kwenye chemsha bongo kwa PIN.",["home","nav"]],
  ["Getting started",4,"Your workspace","Sign in to host. Where registration is available, new hosts can create an account.","","Ingia ili kuandaa shughuli. Pale usajili unapopatikana, waandaaji wapya wanaweza kufungua akaunti.",["login","register"]],
  ["Live quizzes",6,"Write the question","Name your quiz, add answer choices and mark the correct answer.","","Ipe chemsha bongo jina, andika swali, ongeza machaguo na uchague jibu sahihi.",["editor","question-0","question-1","question-2","question-3","question-4","question-5","question-6","question-7","question-8","question-9","question-10","question-11","question-12"]],
  ["Live quizzes",5,"Open the lobby","Start the activity. Players enter the host’s PIN, choose a nickname and join.","","Anzisha mchezo. Wachezaji waingize PIN ya mwenyeji, wachague jina la mchezo kisha wajiunge.",["lobby","pin-0","pin-1","pin-2","pin-3","pin-4","pin-5","pin-6","nickname"]],
  ["Live quizzes",5,"Answer together","The question opens on each phone. Choose an answer, then see the reveal.","","Swali huonekana kwenye kila simu. Chagua jibu, kisha uone jibu sahihi.",["answer","reveal"]],
  ["Tournament hosting",5,"Set the competition","Choose Host a tournament, sign in, select a format and enter the event details.","","Chagua kuandaa mashindano, ingia, chagua mfumo na uweke taarifa za mashindano.",["formats","configure"]],
  ["Tournament hosting",5,"Build the field","Register teams, check the roster and prepare the competition rooms.","","Sajili timu, kagua orodha na uandae vyumba vya mashindano.",["register-team","teams","rooms"]],
  ["Tournament hosting",5,"Assign the officials","In an authorized room-scoring tournament, assign a judge and a room host to each room.","","Katika mashindano yaliyoidhinishwa kwa alama za vyumba, panga mwamuzi na msimamizi kwa kila chumba.",["assign","readiness"]],
  ["Tournament hosting",5,"Plan each round","Set the questions and scoring ranges. Check the organizer guide for outstanding tasks.","","Panga maswali na viwango vya alama. Kagua kazi zilizobaki katika mwongozo wa mratibu.",["plan","guide"]],
  ["Tournament hosting",5,"Release the fixtures","Generate pairings, choose rooms and release the draw when it is ready.","","Tengeneza jozi, chagua vyumba na uchapishe ratiba inapokuwa tayari.",["draw-released","fixtures"]],
  ["Tournament operations",6,"The judge submits","The assigned judge selects a team, round and question, then submits two points.","","Mwamuzi wa chumba huchagua timu, raundi na swali, kisha huwasilisha alama mbili.",["judge","submitted"]],
  ["Tournament operations",6,"The room host verifies","The submission waits in the assigned room’s queue. Official standings hold until approval.","","Alama husubiri kwenye foleni ya chumba husika. Msimamo rasmi hubadilika baada ya idhini.",["review","before-score","official"]],
  ["Results & spectators",6,"Follow the official result","Spectators open the shared standings. Expand a team to see its round scores.","","Watazamaji hufungua msimamo ulioshirikiwa. Fungua timu ili kuona alama za kila raundi.",["guest-entry","current-breakdown"]],
  ["Results & spectators",4,"From rounds to the final","The final draw awaits qualification. In a separate completed championship, spectators can inspect the round totals.","","Ratiba ya fainali husubiri timu kufuzu. Katika mashindano mengine yaliyokamilika, watazamaji wanaweza kukagua alama za kila raundi.",["final-draw","standings"]],
  ["Learning institutions",6,"Make learning engaging","Teachers check understanding in class. Schools and universities can compete across rooms.","","Walimu hukagua uelewa darasani. Shule na vyuo vinaweza kushindana katika vyumba mbalimbali.",["lesson"]],
  ["For Business",4,"Corporate training","Check understanding after a presentation with a live quiz.","","Kagua uelewa baada ya wasilisho kwa chemsha bongo ya moja kwa moja.",["training"]],
  ["For Business",4,"Employee onboarding","Introduce a new team to workplace procedures through questions and discussion.","","Tambulisha taratibu za kazi kwa timu mpya kupitia maswali na majadiliano.",["onboarding"]],
  ["For Business",4,"Team building","Share a game PIN and bring colleagues into the same quiz.","","Shiriki PIN ya mchezo ili wafanyakazi wenzako wajiunge na chemsha bongo moja.",[]],
  ["For Business",4,"Corporate competitions","Run an interdepartmental competition with teams and official standings.","","Andaa mashindano baina ya idara yenye timu na msimamo rasmi.",[]],
  ["For Business",4,"Events and conferences","Invite an audience to answer on their phones while the host runs the session.","","Alika hadhira ijibu kupitia simu huku mwenyeji akiendesha kipindi.",[]],
  ["For Business",4,"Organizational assessments","Use quiz results to start a discussion about topics that need more practice.","","Tumia matokeo kuanzisha majadiliano kuhusu mada zinazohitaji mazoezi zaidi.",["assessment"]],
  ["Community",6,"Bring communities together","Quiz clubs, debate groups, youth and faith communities can run friendly competitions.","","Vilabu vya chemsha bongo na mijadala, vikundi vya vijana na jumuiya za imani vinaweza kuandaa mashindano ya kirafiki.",["community"]],
  ["Closing",4,"Create. Compete. Connect.","Explore QuizoTab. Create a quiz, host a tournament or join with a PIN.","","Gundua QuizoTab. Tengeneza chemsha bongo, andaa mashindano au jiunge kwa PIN.",[]]
];

 // Editorial diagrams describe use cases. They never display fictional scores.
export const journeys = {
  "Team building": [["Host", "Share one PIN"], ["Colleagues", "Join together"], ["Group", "Discuss the reveal"]],
  "Corporate competitions": [["Departments", "Register teams"], ["Officials", "Review scores"], ["Spectators", "Follow standings"]],
  "Events and conferences": [["Presenter", "Open the lobby"], ["Audience", "Answer by phone"], ["Room", "Discuss the result"]]
};
