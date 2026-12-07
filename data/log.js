const WEEKS={2:"Methods",3:"States and nations",4:"Regimes",5:"Democratisation",6:"Political culture",7:"Parties",8:"Elections",9:"Executives",10:"Territorial politics",11:"Globalisation"};
// [week, concept, type ("miss" | "asked"), what went wrong, definition, example, hook, date added]
const LOG=[
[2,"MSSD vs MDSD (Mill's methods)","miss","Paired MSSD with the Method of Agreement.","MSSD compares <b>similar</b> cases with <b>different</b> outcomes and looks for the one factor that differs: <b>Method of Difference</b>. MDSD compares <b>different</b> cases with the <b>same</b> outcome and looks for the shared factor: <b>Method of Agreement</b>.","Slovakia vs Czechia (similar history, both EU/NATO) differ on a foreign-policy position → MSSD. Slovakia, Hungary and Italy (very different systems) share an outcome → MDSD.","<b>S</b>imilar → <b>D</b>ifference; different → agreement. The speaker notes swap the labels, so go by the slide table.","2026-12-06"],
[2,"Independent vs dependent variable","miss","Called XY in “XY → gun violence” the research question.","The <b>independent variable</b> is the presumed cause. The <b>dependent variable</b> is the outcome you're explaining.","“Gun laws → gun violence”: gun laws are independent, gun violence is dependent.","The dependent variable <b>depends</b> on the other one.","2026-12-06"],
[2,"Strands of new institutionalism","miss","Picked historical institutionalism as “NOT a strand”.","New institutionalism (late 20th c.) says institutions structure and constrain behaviour. Three strands: <b>rational choice</b> (utility-maximising within rules), <b>historical</b> (path dependence), <b>sociological</b> (norms and culture). <b>Behaviouralism</b> is not a strand: it's the 1950s approach new institutionalism reacted against.","Historical: once a country adopts PR, parties form around it and switching back becomes very hard.","Rational, Historical, Sociological = “RHS”. Behaviouralism came before.","2026-12-06"],
[2,"Structure vs agency","miss","Picked “structure is all that matters”.","Structure = institutions, rules and roles. Agency = the people in them and their choices. The lecturer's line: <b>“structure matters, but so does agency.”</b> Appears in L2, L3 and L9.","Slovakia's presidents had the same powers but very different influence. Čaputová, with limited powers, still acted as a counterweight to Fico's government.","Same rules + different result = the person made the difference.","2026-12-06"],
[3,"Rokkan's four stages of state-building","miss","Put nation building first.","1 <b>State formation</b> → 2 <b>Nation building</b> → 3 <b>Mass democracy</b> → 4 <b>Welfare state</b>.","France: the monarchy centralises territory, the Republic spreads French language and identity, then universal suffrage, then the post-war welfare state.","You need a state before you can build a nation inside it.","2026-12-06"],
[3,"Responsibility to protect (R2P)","miss","Thought it means a state's duty to defend its borders.","Grounds for <b>international intervention</b> in failing states that can't or won't protect their own population. It qualifies sovereignty and stands against strict non-interference.","NATO's 2011 intervention in Libya was justified with R2P.","R2P protects <b>people</b> from their own state, not the state from outsiders.","2026-12-06"],
[3,"Consociation","asked","Asked what it is.","Power-sharing for divided states: group elites govern together instead of the majority ruling. It works <b>only when institutions prevent the majority from outvoting the minority</b> (grand coalitions, vetoes, proportional posts, group autonomy).","Belgium, Switzerland, post-war Bosnia and Herzegovina.","Consociation = co-governing. Linked to Lijphart's consensus democracy.","2026-12-06"],
[3,"Cosmopolitanism","miss","Said nation-states get stronger through globalisation.","In a connected world we no longer need nation-states: national identities matter less, borders lose significance, and the nation-state <b>declines</b> as a decision-making unit.","Someone who identifies as “European” or a “citizen of the world” before “Slovak”.","Cosmos = world, so world over nation.","2026-12-06"],
[3,"Olson (1993): stationary vs roving bandit","asked","Asked to go over it again.","A <b>roving bandit</b> steals everything and moves on. A <b>stationary bandit</b> settles and rules, so he has an “encompassing interest” in the society's prosperity: he limits theft, keeps order and provides public goods. For Olson, that's the origin of the state. Democracy goes further, because the majority “owns” the state.","A warlord who stops raiding villages and starts collecting regular taxes and building roads.","A farmer doesn't eat the seed corn.","2026-12-06"],
[4,"Friedrich's six-point syndrome","miss","Said it defines fascism.","Six features of <b>totalitarianism</b> (communist and fascist): official ideology · single mass party with one leader · terroristic police · central control of the economy · monopoly of armed force · monopoly of mass communications.","Stalin's USSR and Nazi Germany fit all six.","Six points = total control. Fascism has its own typology (Payne's three negations).","2026-12-06"],
[4,"Pre-communist dictatorships","miss","Said they fully matched the six points.","Totalitarian regimes mobilise and remake society. Authoritarian regimes want uncontested power and passive masses. Pre-communist dictatorships (Hungary, Romania, Poland, Yugoslavia) had <b>almost no</b> totalitarian features, so they were <b>authoritarian</b>.","Horthy's Hungary (royal dictatorship), Piłsudski's Poland (authoritarian moderniser).","Totalitarian = mobilise everyone. Authoritarian = just don't challenge me.","2026-12-06"],
[4,"Lijphart: majoritarian vs consensus","miss","Picked a majoritarian set as consensus, and strong bicameralism as “NOT consensus”.","Two dimensions with five features each. <b>Executives–parties</b>: cabinet type, executive–legislative balance, party system, electoral system, interest groups. <b>Federal–unitary</b>: unitary/federal, uni/bicameral, flexible/rigid constitution, judicial review, central bank.","UK = majoritarian. Switzerland and Belgium = consensus.","Majoritarian <b>concentrates</b> power, consensus <b>disperses</b> it. See the Lijphart and Dahl page.","2026-12-06"],
[4,"Dahl","asked","Asked to go over Dahl.","<b>Polyarchy</b> (W4): freedoms to organise and express, alternative information, right to vote and stand, competition for support and votes, free and fair elections, policy dependent on votes. All <b>procedures</b>, no outcomes. <b>Democratisation</b> (W5): a regime democratises only when repression costs more than toleration.","“Guaranteed socio-economic equality” is NOT on Dahl's list. That's the substantive view.","Dahl = rules of the game + cost–benefit.","2026-12-06"],
[4,"The five communist states","miss","Picked Laos as “NOT communist”.","China, <b>Laos</b>, Cuba, North Korea, Vietnam.","Venezuela is not one of them.","C-L-C-N-V: “China Likes Cuban North-Vietnamese”.","2026-12-06"],
[5,"Tests of consolidation","miss","Gave “the only game in town” to O'Donnell.","<b>Huntington</b>: two-turnover test. <b>Linz</b>: “the only game in town”. <b>O'Donnell</b>: “likely to endure”.","Slovakia passed the two-turnover test once power had changed hands at elections twice.","<b>H</b>untington = <b>h</b>anded over twice. <b>L</b>inz = <b>l</b>ast game in town.","2026-12-06"],
[5,"Triple transition","miss","Said all three levels change at the same speed.","<b>Identity</b> changes over centuries, <b>rules</b> over decades, <b>normal politics</b> over years. A transition has to renegotiate all three at once.","Post-1989 Czechoslovakia changed regime, economy and finally borders (1993 split) all at once.","The deeper the level, the slower it changes.","2026-12-06"],
[5,"Huntington's waves","miss","Said the third wave began in 1989, and the second reverse wave was the Eastern Bloc collapse.","1st 1828–1926 → reverse 1922–45 (fascism, communism) → 2nd 1945–62 → reverse 1958–75 (<b>military coups</b>) → <b>3rd from 1974, starting in Portugal</b>.","Greece, Turkey and Latin American coups = second reverse wave.","1974 Carnation Revolution starts wave 3. 1989 is <b>inside</b> wave 3.","2026-12-06"],
[5,"Endogenous vs exogenous causes","miss","Picked contagion as “NOT exogenous”.","Endogenous = internal (economy, education, culture). Exogenous = external: war, occupation, example of neighbours, coercion, EU conditionality, <b>contagion and diffusion</b>.","EU accession conditions pushed Slovakia toward democratic standards in the late 1990s.","Exo = outside. Anything that crosses a border is exogenous.","2026-12-06"],
[5,"Three stages of a revolution","asked","Asked to go over it again.","<b>Prelude → revolutionary activity → consolidation of the new regime.</b> Don't confuse it with democratisation (liberalisation → transition → consolidation) or the triple transition.","1989 Velvet Revolution: dissent → November protests → new government and elections.","Three different three-step sequences in Week 5. Know which is which.","2026-12-06"],
[5,"Regime responses","miss","Picked collapse as “NOT a response”.","<b>Reform</b> (partial or full) · <b>repression</b> (control kept, no change) · <b>collapse</b>.","Poland 1989 = reform. China 1989 = repression. East Germany 1989 = collapse.","Bend, crush, or break.","2026-12-06"],
[5,"Conditions of a consolidated democracy","miss","Picked “usable bureaucracy” as “NOT a condition”.","A free and lively <b>civil society</b> · an autonomous <b>political society</b> · <b>rule of law</b> · a <b>state bureaucracy</b> usable by the new government.","A dominant single party is NOT a condition.","Civil, political, legal, administrative: four pillars.","2026-12-06"],
[6,"Social capital (Putnam)","miss","Said it's the share of university graduates.","The <b>networks, norms and trust</b> behind associational life. Putnam argues it has declined in advanced democracies.","Churches, unions, parent-teacher associations, volunteer clubs.","Capital made of relationships, not money or degrees.","2026-12-06"],
[6,"Inglehart–Welzel cultural map","miss","Said the axes are left–right and liberal–authoritarian.","Two axes from the World Values Survey: <b>traditional vs secular-rational</b> and <b>survival vs self-expression</b> values.","Protestant Europe sits top-right: secular and self-expression.","Tradition vs reason, and survival vs self-expression.","2026-12-06"],
[7,"Lipset & Rokkan's cleavages","miss","Said urban–rural and materialist–post-materialist came from the national revolution.","<b>National revolution</b> → centre–periphery, state–church. <b>Industrial revolution</b> → land–industry, owner–worker. Later: winners vs losers of globalisation (Kriesi).","Centre–periphery: Catalonia vs Madrid. State–church: Germany's Kulturkampf.","National = who belongs and who rules. Industrial = money.","2026-12-06"],
[8,"Turnout and electoral systems","miss","Said turnout is higher under majoritarian systems.","Duverger's law: FPTP tends to produce two parties. <b>Turnout is higher under PR</b>, because fewer votes are wasted.","In a safe UK seat, a minority-party vote changes nothing, so many stay home.","PR = every vote counts = more people vote.","2026-12-06"],
[10,"Subsidiarity","miss","Said decisions are always taken at the national level.","Decisions should be taken at the <b>lowest level possible</b> while still being effective.","The EU leaves school curricula to member states but handles trade centrally.","A bottom-first rule.","2026-12-06"],
[10,"What helps federations survive","miss","Picked “more than two entities” as “NOT a factor”.","Continuing external threat · <b>more than two entities</b> (no zero-sum games) · elites more moderate than the public. Exactly two units is a weakness.","Czechoslovakia (two units) split. Switzerland (26 cantons) survives.","Two units = tug of war.","2026-12-06"],
[11,"Globalisation and the state: three views","miss","Said the state-centric view means the nation-state has disappeared.","<b>Retreat</b>: states lose power to the EU, NATO and others. <b>State-centric</b>: states <b>expand</b> their capacity through international organisations. <b>Pragmatic</b>: some win, some lose.","State-centric: the U.S. shapes global rules through the IMF and WTO.","State-centric = the state is still at the centre.","2026-12-06"],
[11,"Political globalisation","miss","Said its main manifestation is free-trade zones.","The main manifestation of political globalisation is <b>democratisation</b>, plus human rights promotion, NGOs and IGOs, and EU conditionality.","Free-trade zones are economic globalisation.","Political → democracy. Economic → markets. Cultural → homogenisation.","2026-12-06"],
[4,"Bicameralism","asked","Asked what bicameralism is.","A <b>bicameral</b> parliament has two chambers. A <b>unicameral</b> one has a single chamber. <b>Strong bicameralism</b> (Lijphart): the two chambers are <b>equally powerful</b> and <b>differently composed</b>, e.g. one represents citizens and the other the regions. <b>Weak bicameralism</b>: the second chamber is clearly weaker and can only delay or advise. In Lijphart, unicameral = <b>majoritarian</b> (power concentrated), strong bicameralism = <b>consensus</b> (power dispersed). It sits on the federal–unitary dimension and often goes with federalism, where the second chamber speaks for the regions.","Strong: the U.S. Congress (House and Senate) and the Swiss Federal Assembly. Weak: the UK House of Lords, or the Czech Senate. Unicameral: the Slovak National Council.","Bi = two houses. Two equal houses = power split = consensus.","2026-12-06"],
[8,"FPTP (first past the post)","asked","Asked what FPTP is.","A <b>plurality</b> system in <b>single-member districts</b>: each district elects one MP, and the candidate with the <b>most votes</b> wins, even without a majority (over 50%). Votes for losing candidates elect nobody, so results are <b>disproportional</b>: big parties win more seats than their vote share, small parties fewer. <b>Duverger's law</b>: FPTP tends to produce a <b>two-party system</b>. In Lijphart it's the <b>majoritarian</b> electoral system, the opposite of PR (consensus). Pros (lecture): strong single-party government, keeps extremists out, \"what you see is what you get\". Con: up to 49% can end up unrepresented.","UK House of Commons and U.S. Congress. A candidate can win a seat with 35% if the other 65% is split among several rivals.","Past the post first = win. No need for 50%, just be ahead.","2026-12-06"]
];
// Mini-quiz per concept: [question, [correct, wrong, wrong, wrong]]. Options are kept similar in length and form.
const QZ={
"MSSD vs MDSD (Mill's methods)":[
["MSSD compares cases that are…",["Similar, with different outcomes","Different, with similar outcomes","Similar, with similar outcomes","Different, with different outcomes"]],
["Which of Mill's methods matches MDSD?",["Method of Agreement","Method of Difference","Method of Concomitant Variation","Method of Residues"]],
["Slovakia and Czechia differ on one policy despite similar histories. Which design fits?",["MSSD","MDSD","Large-n study","Single-case study"]]],
"Independent vs dependent variable":[
["In \"gun laws → gun violence\", gun violence is the…",["Dependent variable","Independent variable","Control variable","Intervening variable"]],
["The independent variable is the…",["Presumed cause","Observed outcome","Case selected","Research question"]],
["\"Wealth → democracy\": which is the independent variable?",["Wealth","Democracy","Both equally","Neither of them"]]],
"Strands of new institutionalism":[
["Which is NOT a strand of new institutionalism?",["Behaviouralist","Rational choice","Historical","Sociological"]],
["Path dependence is central to which strand?",["Historical","Rational choice","Sociological","Behaviouralist"]],
["Which strand stresses norms and culture?",["Sociological","Historical","Rational choice","Positivist"]]],
"Structure vs agency":[
["\"Structure\" refers to…",["Institutions, rules and roles","Individual leaders' choices","Public opinion and protest","Economic growth rates"]],
["Same constitution, very different presidents' influence. What does this show?",["Agency matters too","Only structure matters","Constitutions are irrelevant","Presidents have no power"]],
["The lecturer's own position on structure vs agency is…",["Both matter","Only structure matters","Only agency matters","Neither explains much"]]],
"Rokkan's four stages of state-building":[
["What is Rokkan's first stage?",["State formation","Nation building","Mass democracy","Welfare state"]],
["What comes directly after nation building?",["Mass democracy","Welfare state","State formation","Federalisation"]],
["Extending voting rights to the masses belongs to which stage?",["Mass democracy","Nation building","State formation","Welfare state"]]],
"Responsibility to protect (R2P)":[
["R2P provides grounds for…",["Intervention in failing states","Defending a state's borders","Absolute non-interference","Joining military alliances"]],
["R2P mainly protects…",["A state's own population","A state's territory","A ruling government","International trade"]],
["How does R2P relate to sovereignty?",["It qualifies sovereignty","It strengthens sovereignty","It abolishes sovereignty","It ignores sovereignty"]]],
"Consociation":[
["Consociation is designed for…",["Deeply divided societies","Homogeneous nation-states","Two-party systems","Military regimes"]],
["When does a consociation work, per the lecture?",["When the minority can't be outvoted","When the majority rules alone","When one group holds power","When elections are suspended"]],
["Which is a typical consociational tool?",["Minority veto","Single-party cabinet","Plurality elections","Unitary centralisation"]]],
"Cosmopolitanism":[
["Cosmopolitanism expects the nation-state to…",["Decline in importance","Grow in importance","Stay exactly the same","Replace the EU"]],
["Under cosmopolitanism, national identities…",["Matter less","Matter more","Become ethnic","Become legal"]],
["Cosmopolitanism links mainly to which process?",["Globalisation","Decolonisation","Industrialisation","Federalisation"]]],
"Olson (1993): stationary vs roving bandit":[
["Why does the stationary bandit limit his theft?",["He profits from long-term prosperity","He is elected and can be removed","He fears foreign intervention","He shares power with nobles"]],
["The roving bandit…",["Takes everything and moves on","Settles and collects taxes","Provides public goods","Builds a democracy"]],
["For Olson, the stationary bandit explains the origin of…",["The state","The market","The nation","The church"]]],
"Friedrich's six-point syndrome":[
["The six-point syndrome defines…",["Totalitarianism","Authoritarianism","Fascism only","Illiberal democracy"]],
["Which is one of the six points?",["Monopoly of mass communications","Free and fair elections","Independent central bank","Multiple competing parties"]],
["Which is NOT one of the six points?",["Independent judiciary","Official ideology","Terroristic police control","Central control of economy"]]],
"Pre-communist dictatorships":[
["Pre-communist Eastern European dictatorships were mostly…",["Authoritarian","Totalitarian","Democratic","Consociational"]],
["Did they have an official state ideology?",["No, not really","Yes, a rigid one","Yes, communist","Yes, liberal"]],
["Horthy's Hungary is classified as a…",["Royal dictatorship","Totalitarian state","Quasi-fascist state","Military junta"]]],
"Lijphart: majoritarian vs consensus":[
["Which is a consensus feature?",["Strong bicameralism","Flexible constitution","Two-party system","Unitary state"]],
["Which is a majoritarian feature?",["Single-party cabinet","Corporatist bargaining","Independent central bank","Strong judicial review"]],
["The federal–unitary dimension asks…",["How much the winner can change","How easily one party wins","How many voters turn out","How the head of state is chosen"]]],
"Dahl":[
["Which is NOT on Dahl's polyarchy list?",["Socio-economic equality","Freedom of expression","Right to vote","Alternative information"]],
["Dahl's polyarchy is a … definition of democracy.",["Procedural","Substantive","Deliberative","Participatory"]],
["When does an autocracy democratise, per Dahl?",["When repression costs more than toleration","When GDP passes a set threshold","When a foreign power invades","When the leader dies in office"]]],
"The five communist states":[
["Which is one of the five communist states?",["Laos","Venezuela","Belarus","Myanmar"]],
["Which is NOT one of the five?",["Venezuela","Vietnam","Cuba","North Korea"]],
["How many communist states does the lecture list?",["Five","Three","Seven","Nine"]]],
"Tests of consolidation":[
["Who proposed the two-turnover test?",["Huntington","Linz","O'Donnell","Dahl"]],
["\"The only game in town\" is whose idea?",["Linz","Huntington","O'Donnell","Lipset"]],
["O'Donnell calls democracy consolidated when it is…",["Likely to endure","The only game in town","Turned over twice","Fully federal"]]],
"Triple transition":[
["Which level takes centuries to change?",["Identity","Rules","Normal politics","Elections"]],
["Rules (constitution, institutions) change over…",["Decades","Centuries","Years","Months"]],
["Normal politics concerns…",["Allocating power and resources","Borders of the nation-state","Writing the constitution","Citizenship and identity"]]],
"Huntington's waves":[
["The third wave began in…",["1974, Portugal","1989, Berlin","1945, Germany","1828, United States"]],
["The second reverse wave (1958–75) mainly brought…",["Military coups","Fascist takeovers","Communist revolutions","Colonial independence"]],
["The fall of the Eastern Bloc belongs to…",["The third wave","The second wave","A reverse wave","The first wave"]]],
"Endogenous vs exogenous causes":[
["Which is an exogenous cause?",["EU conditionality","Rising literacy","Urbanisation","Economic growth"]],
["Which is an endogenous cause?",["Education levels","Occupation","Diffusion","Diplomatic pressure"]],
["Contagion from neighbours is…",["Exogenous","Endogenous","Neither","Both equally"]]],
"Three stages of a revolution":[
["What is the first stage of a revolution?",["Prelude","Liberalisation","Identity","Repression"]],
["What is the final stage?",["Consolidation of the new regime","Transition to democracy","Normal politics","Collapse of the old regime"]],
["\"Liberalisation → transition → consolidation\" describes…",["Democratisation","Revolution","Triple transition","Huntington's waves"]]],
"Regime responses":[
["Which is NOT one of the three regime responses?",["Federalisation","Reform","Repression","Collapse"]],
["China in 1989 is an example of…",["Repression","Reform","Collapse","Transition"]],
["Poland's Round Table in 1989 is an example of…",["Reform","Repression","Collapse","Revolution"]]],
"Conditions of a consolidated democracy":[
["Which is a condition of consolidation?",["Rule of law","A dominant party","A strong president","Military oversight"]],
["Which is NOT a condition?",["A dominant single party","A lively civil society","A usable bureaucracy","An autonomous political society"]],
["How many conditions does the lecture list?",["Four","Two","Six","Eight"]]],
"Social capital (Putnam)":[
["Social capital consists of…",["Networks, norms and trust","Wealth, income and assets","Degrees, skills and training","Laws, courts and police"]],
["Putnam argues social capital in advanced democracies has…",["Declined","Increased","Stayed stable","Disappeared"]],
["Which is an example of social capital?",["A parent-teacher association","A university diploma","A national bank account","A government ministry"]]],
"Inglehart–Welzel cultural map":[
["One axis of the map runs…",["Traditional to secular-rational","Left to right","Rich to poor","Liberal to authoritarian"]],
["The other axis runs…",["Survival to self-expression","Urban to rural","Young to old","Religious to atheist"]],
["The map's data comes from…",["The World Values Survey","The Manifesto Project","The UN census","The CSES study"]]],
"Lipset & Rokkan's cleavages":[
["Which cleavage came from the national revolution?",["State–church","Owner–worker","Land–industry","Urban–rural"]],
["Which came from the industrial revolution?",["Owner–worker","Centre–periphery","State–church","Winners–losers"]],
["Who added winners vs losers of globalisation?",["Kriesi","Lijphart","Inglehart","Putnam"]]],
"Turnout and electoral systems":[
["Turnout is usually higher under…",["Proportional representation","First past the post","Two-round systems","Bloc voting"]],
["Why does PR raise turnout?",["Fewer votes are wasted","Voting is compulsory","Ballots are simpler","Districts are smaller"]],
["Duverger's law links FPTP to…",["A two-party system","A multi-party system","A dominant-party system","A no-party system"]]],
"Subsidiarity":[
["Subsidiarity means deciding at the…",["Lowest effective level","Highest possible level","National level always","Supranational level"]],
["Subsidiarity is a core principle of…",["The European Union","The United Nations","NATO","The WTO"]],
["Subsidiarity is an argument for…",["Decentralisation","Centralisation","Federal abolition","Single-party rule"]]],
"What helps federations survive":[
["Which factor helps a federation survive?",["More than two units","Exactly two units","A radical public","No external threat"]],
["Why are two-unit federations fragile?",["They create zero-sum games","They lack a constitution","They have no parliament","They cannot hold elections"]],
["Which federation split, partly for this reason?",["Czechoslovakia","Switzerland","Germany","Belgium"]]],
"Globalisation and the state: three views":[
["The state-centric view says states…",["Gained capacity through IOs","Lost power to the EU","Win or lose by context","Have already disappeared"]],
["The \"retreat of the state\" view says states…",["Lose power to supranational bodies","Gain power through IOs","Win or lose by context","Become more nationalist"]],
["The pragmatic view says…",["Some states win, some lose","All states gain power","All states lose power","States are irrelevant"]]],
"Political globalisation":[
["The main manifestation of political globalisation is…",["Democratisation","Free-trade zones","Cultural homogenisation","Offshore outsourcing"]],
["Free-trade zones belong to which dimension?",["Economic","Political","Cultural","Military"]],
["EU political conditionality is part of…",["Political globalisation","Cultural globalisation","Economic globalisation","Technological change"]]],
"Bicameralism":[
["A bicameral parliament has…",["Two chambers","One chamber","Three chambers","No chambers"]],
["Strong bicameralism belongs to which Lijphart model?",["Consensus","Majoritarian","Presidential","Consociational"]],
["Which is a unicameral parliament?",["Slovak National Council","U.S. Congress","Swiss Federal Assembly","UK Parliament"]]],
"FPTP (first past the post)":[
["To win an FPTP seat, a candidate needs…",["The most votes","Over 50% of votes","A party list place","Two rounds of voting"]],
["FPTP results tend to be…",["Disproportional","Proportional","Random","Equal for all"]],
["In Lijphart's terms, FPTP is…",["Majoritarian","Consensus","Consociational","Federal"]]]
};
