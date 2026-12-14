// Leçons de culture chinoise, rédigées pour Mandarinette.
// words : [chinois, français] (pinyin calculé ; « 字|pīnyīn » pour le forcer).
// quiz : { q, c: [choix], a: index de la bonne réponse, why }
// img : illustration public/culture/<img>.svg

export const CATEGORIES = [
  { id: 'fetes', label: 'Fêtes et traditions', zh: '节日' },
  { id: 'cuisine', label: 'Gastronomie', zh: '美食' },
  { id: 'usages', label: 'Savoir-vivre', zh: '礼仪' },
  { id: 'ecriture', label: 'Langue et écriture', zh: '文字' },
  { id: 'pays', label: 'Villes, peuples et langues', zh: '中国' },
  { id: 'histoire', label: 'Histoire, pensée et arts', zh: '历史' },
  { id: 'symboles', label: 'Symboles et société', zh: '文化' },
]

export const LESSONS = [
  // ───────────── Fêtes ─────────────
  {
    id: 'chunjie', cat: 'fetes', img: 'lanterne', title: 'Le Nouvel An chinois', zh: '春节',
    intro: 'La fête du Printemps, 春节 Chūnjié, est la plus importante de l’année. Elle tombe au premier jour du calendrier lunaire, entre le 21 janvier et le 20 février, et se fête en famille pendant plusieurs jours.',
    parts: [
      ['Le réveillon', 'La veille, 除夕 chúxī, toute la famille se réunit pour le grand dîner, 年夜饭. Dans le nord, on prépare des raviolis 饺子 dont la forme rappelle les anciens lingots d’argent. On sert aussi du poisson 鱼 yú, car il se prononce comme 余 yú « surplus » : 年年有余, « l’abondance chaque année ».'],
      ['Rouge et pétards', 'Tout se pare de rouge, couleur de la chance. On colle sur les portes des sentences parallèles 春联 et le caractère 福 « bonheur », souvent à l’envers : « 福 renversé » se dit 福倒了, qui sonne comme 福到了, « le bonheur est arrivé ». Les pétards 鞭炮 chassaient autrefois le monstre Nian 年.'],
      ['Le plus grand voyage du monde', 'Pour rentrer chez eux, des centaines de millions de Chinois voyagent en même temps : c’est le 春运, la plus grande migration humaine annuelle. Le soir du réveillon, la télévision diffuse le gala 春晚, suivi par des centaines de millions de spectateurs.'],
    ],
    fact: 'On souhaite 新年快乐 « bonne année », mais aussi 恭喜发财 « félicitations et prospérité » : les enfants répondent en tendant la main pour recevoir leur enveloppe rouge !',
    words: [['春节', 'fête du Printemps'], ['除夕', 'réveillon du Nouvel An'], ['饺子', 'raviolis'], ['红包', 'enveloppe rouge'], ['新年快乐|xīnnián kuàilè', 'bonne année'], ['恭喜发财|gōngxǐ fācái', 'félicitations et prospérité']],
    quiz: [
      { q: 'Pourquoi colle-t-on souvent le caractère 福 à l’envers ?', c: ['Par superstition contre les voleurs', '« Renversé » (倒) sonne comme « arrivé » (到)', 'Pour qu’il soit lisible depuis la rue'], a: 1, why: '福倒了 fú dào le sonne comme 福到了 « le bonheur est arrivé ».' },
      { q: 'Pourquoi mange-t-on du poisson au réveillon ?', c: ['鱼 yú sonne comme 余 « surplus, abondance »', 'C’est le plat préféré de l’empereur', 'Le poisson est l’animal de l’année'], a: 0, why: '年年有余 : « avoir de l’abondance chaque année ».' },
      { q: 'Comment s’appelle la grande migration des fêtes ?', c: ['春晚', '春运', '春联'], a: 1, why: '春运 chūnyùn : les transports de la fête du Printemps. 春晚 est le gala télévisé, 春联 les sentences sur les portes.' },
    ],
  },
  {
    id: 'yuanxiao', cat: 'fetes', img: 'tangyuan', title: 'La fête des Lanternes', zh: '元宵节',
    intro: 'Quinze jours après le Nouvel An, à la première pleine lune de l’année, la fête des Lanternes 元宵节 clôt les festivités.',
    parts: [
      ['Lanternes et devinettes', 'Les rues et les parcs s’illuminent de lanternes 灯笼 de toutes formes. On y accroche des devinettes 灯谜 : celui qui trouve la réponse gagne parfois un petit cadeau.'],
      ['Des boulettes pour être ensemble', 'On mange des boulettes de riz gluant, appelées 元宵 dans le nord et 汤圆 dans le sud, fourrées au sésame noir ou aux haricots rouges. Leur forme ronde évoque la réunion de la famille, 团圆 tuányuán.'],
    ],
    fact: 'Autrefois, c’était l’un des rares soirs où les jeunes filles pouvaient sortir librement : on l’appelle parfois la « Saint-Valentin chinoise » d’autrefois.',
    words: [['灯笼', 'lanterne'], ['汤圆', 'boulettes de riz gluant'], ['团圆', 'être réunis (en famille)'], ['月亮', 'lune']],
    quiz: [
      { q: 'Quand a lieu la fête des Lanternes ?', c: ['Le 15e jour du 1er mois lunaire', 'Le jour du solstice d’été', 'Le 1er mai'], a: 0, why: 'C’est la première pleine lune de l’année lunaire, 15 jours après le Nouvel An.' },
      { q: 'Que symbolise la forme ronde des 汤圆 ?', c: ['Le soleil', 'La réunion de la famille', 'L’argent'], a: 1, why: 'Rond, 圆 yuán, comme dans 团圆 « être réunis ».' },
      { q: 'Qu’accroche-t-on aux lanternes ?', c: ['Des vœux pour l’examen', 'Des devinettes', 'Des photos des ancêtres'], a: 1, why: 'Les 灯谜 dēngmí, « énigmes des lanternes ».' },
    ],
  },
  {
    id: 'qingming', cat: 'fetes', img: 'cerfvolant', title: 'Qingming, la fête des morts', zh: '清明节',
    intro: 'Début avril, le 清明节 « fête de la Pure Clarté » est le jour où l’on honore ses ancêtres, au moment où le printemps s’installe.',
    parts: [
      ['Balayer les tombes', 'Les familles se rendent sur les tombes, 扫墓 « balayer les tombes » : on les nettoie, on dépose des fleurs, de la nourriture, et l’on brûle parfois de la monnaie en papier pour les défunts.'],
      ['Une promenade de printemps', 'C’est aussi le moment de 踏青 « fouler le vert » : se promener dans la nature, faire voler des cerfs-volants 风筝. Le souvenir des morts et la joie du renouveau se mêlent.'],
    ],
    fact: '清明 est aussi l’une des 24 « périodes solaires » du calendrier traditionnel, qui rythmaient les travaux des champs.',
    words: [['清明节', 'fête de Qingming'], ['扫墓', 'balayer les tombes'], ['风筝', 'cerf-volant'], ['春天', 'printemps']],
    quiz: [
      { q: 'Que fait-on principalement à Qingming ?', c: ['On nettoie les tombes des ancêtres', 'On mange des gâteaux de lune', 'On organise des courses de bateaux'], a: 0, why: '扫墓 sǎomù : entretenir les tombes et honorer les défunts.' },
      { q: 'Que signifie 踏青 tàqīng ?', c: ['Boire du thé vert', 'Se promener dans la nature au printemps', 'Peindre en vert'], a: 1, why: 'Littéralement « fouler le vert » : une sortie de printemps.' },
      { q: 'Vers quelle date tombe Qingming ?', c: ['Fin décembre', 'Début avril', 'Mi-août'], a: 1, why: 'Le 4 ou le 5 avril, selon les années.' },
    ],
  },
  {
    id: 'duanwu', cat: 'fetes', img: 'bateaudragon', title: 'La fête des Bateaux-dragons', zh: '端午节',
    intro: 'Le 5e jour du 5e mois lunaire (en juin), le 端午节 célèbre la mémoire d’un poète, avec des courses de bateaux spectaculaires.',
    parts: [
      ['La légende de Qu Yuan', 'Qu Yuan 屈原, poète et ministre loyal du royaume de Chu, se serait noyé dans la rivière Miluo, désespéré par la chute de son pays, il y a plus de 2 000 ans. Les villageois partirent en barque pour le chercher, en frappant des tambours pour éloigner les poissons.'],
      ['Courses et 粽子', 'On organise des courses de bateaux-dragons 赛龙舟, longues pirogues à tête de dragon où des dizaines de rameurs suivent le rythme d’un tambour. On mange des 粽子 : du riz gluant enveloppé dans des feuilles de bambou, salé ou sucré selon les régions.'],
    ],
    fact: 'Les courses de bateaux-dragons sont devenues un sport international, pratiqué jusqu’en France dans de nombreux clubs.',
    words: [['端午节', 'fête des Bateaux-dragons'], ['龙舟', 'bateau-dragon'], ['粽子', 'zongzi (riz gluant en feuilles)'], ['比赛', 'compétition']],
    quiz: [
      { q: 'En mémoire de qui célèbre-t-on le 端午节 ?', c: ['Confucius', 'Le poète Qu Yuan', 'L’empereur Qin Shi Huang'], a: 1, why: 'Le poète Qu Yuan, qui se serait noyé dans la rivière Miluo.' },
      { q: 'Qu’est-ce qu’un 粽子 ?', c: ['Du riz gluant dans des feuilles de bambou', 'Un gâteau de lune', 'Une soupe de nouilles'], a: 0, why: 'Le zongzi, salé ou sucré, se mange à cette fête.' },
      { q: 'Pourquoi frappait-on des tambours sur les barques ?', c: ['Pour réveiller le dragon', 'Pour éloigner les poissons du corps du poète', 'Pour annoncer la pluie'], a: 1, why: 'Selon la légende ; aujourd’hui le tambour donne le rythme aux rameurs.' },
    ],
  },
  {
    id: 'zhongqiu', cat: 'fetes', img: 'gateaulune', title: 'La fête de la Mi-Automne', zh: '中秋节',
    intro: 'Le 15e jour du 8e mois lunaire (en septembre ou début octobre), quand la lune est la plus ronde et la plus brillante, les familles se réunissent pour l’admirer.',
    parts: [
      ['Gâteaux de lune', 'On offre et partage des gâteaux de lune 月饼, ronds comme la pleine lune, fourrés à la pâte de lotus, aux haricots rouges ou avec un jaune d’œuf salé qui figure la lune.'],
      ['La légende de Chang’e', 'Chang’e 嫦娥 aurait avalé l’élixir d’immortalité et se serait envolée vers la lune, où elle vit avec un lapin de jade 玉兔. La Chine a d’ailleurs baptisé ses sondes lunaires Chang’e et ses rovers Yutu (« lapin de jade »).'],
    ],
    fact: 'Le poème le plus connu de Chine, « Pensée par une nuit calme » de Li Bai, parle justement de la lune et du mal du pays : 举头望明月，低头思故乡 « je lève la tête vers la lune brillante, je baisse la tête et pense à mon pays natal ».',
    words: [['中秋节', 'fête de la Mi-Automne'], ['月饼', 'gâteau de lune'], ['月亮', 'lune'], ['家人', 'famille, les siens']],
    quiz: [
      { q: 'Qui vit sur la lune selon la légende ?', c: ['Chang’e et un lapin de jade', 'Le roi singe', 'Un dragon d’or'], a: 0, why: 'Chang’e 嫦娥 et le lapin de jade 玉兔.' },
      { q: 'Que représente souvent le jaune d’œuf salé dans le 月饼 ?', c: ['Le soleil', 'La pleine lune', 'Une pièce d’or'], a: 1, why: 'Le jaune rond figure la lune.' },
      { q: 'Comment s’appellent les sondes lunaires chinoises ?', c: ['Long March', 'Chang’e', 'Shenzhou'], a: 1, why: 'Les missions lunaires portent le nom de Chang’e, les rovers celui de Yutu.' },
    ],
  },

  // ───────────── Gastronomie ─────────────
  {
    id: 'cuisines', cat: 'cuisine', img: 'piment', title: 'Les grandes cuisines régionales', zh: '八大菜系',
    intro: 'Il n’existe pas « une » cuisine chinoise, mais des cuisines. On en cite traditionnellement huit grandes, 八大菜系, dont celles du Sichuan, de Canton, du Shandong ou du Hunan.',
    parts: [
      ['Sud sucré, nord salé', 'Un dicton résume : 南甜北咸东辣西酸, « le sud sucré, le nord salé, l’est pimenté, l’ouest acide ». Le nord, terre de blé, mange des nouilles, des raviolis et des petits pains 馒头 ; le sud, terre de rizières, du riz.'],
      ['Le Sichuan : 麻辣', 'La cuisine du Sichuan est célèbre pour le 麻辣 málà : 辣 « piquant » du piment, et 麻 « engourdissant », la sensation de picotement du poivre du Sichuan 花椒. Plats phares : 麻婆豆腐 (tofu épicé) et 宫保鸡丁 (poulet aux cacahuètes).'],
      ['Canton : 点心', 'La cuisine cantonaise privilégie la fraîcheur et les goûts délicats. Le matin, on y prend le 早茶 « thé du matin » avec des 点心 dim sum : bouchées vapeur, raviolis aux crevettes, brioches au porc laqué.'],
    ],
    fact: 'Le « poulet du général Tao », star des restaurants chinois en Amérique du Nord, est presque inconnu en Chine : il a été inventé à Taïwan puis adapté aux goûts américains.',
    words: [['辣', 'piquant, épicé'], ['甜', 'sucré'], ['咸', 'salé'], ['酸', 'acide'], ['米饭', 'riz cuit'], ['面条', 'nouilles']],
    quiz: [
      { q: 'Que veut dire 麻 dans 麻辣 ?', c: ['Sucré', 'Engourdissant (poivre du Sichuan)', 'Frit'], a: 1, why: 'Le poivre du Sichuan 花椒 provoque un léger picotement engourdissant.' },
      { q: 'Dans le nord de la Chine, on mange traditionnellement surtout…', c: ['Du riz', 'Des produits à base de blé', 'Du maïs'], a: 1, why: 'Nouilles, raviolis et petits pains : le nord cultive le blé.' },
      { q: 'Que sont les 点心 ?', c: ['Des bouchées servies avec le thé', 'Des épices', 'Des desserts glacés'], a: 0, why: 'Les dim sum de la cuisine cantonaise.' },
    ],
  },
  {
    id: 'plats', cat: 'cuisine', img: 'canard', title: 'Plats emblématiques', zh: '名菜',
    intro: 'Canard laqué, fondue, raviolis… Quelques plats incontournables à goûter et à savoir commander.',
    parts: [
      ['Le canard laqué de Pékin', 'Le 北京烤鸭 est rôti jusqu’à ce que la peau soit croustillante, puis découpé à table. On l’enroule dans de fines crêpes avec une sauce sucrée 甜面酱, de la ciboule et du concombre.'],
      ['La fondue 火锅', 'Au centre de la table, un bouillon frémit ; chacun y plonge viande, légumes, tofu. À Chongqing et au Sichuan, il est rouge de piment ; à Pékin, on fait cuire de fines tranches de mouton dans une marmite en cuivre. Le 鸳鸯锅 « marmite des canards mandarins » est séparé en deux : une moitié épicée, une moitié douce.'],
      ['Les raviolis 饺子', 'Fourrés de porc et de chou, de bœuf ou de légumes, bouillis, vapeur ou grillés (锅贴), on les trempe dans du vinaigre noir. Les faire ensemble en famille est une tradition, surtout au Nouvel An.'],
    ],
    fact: 'Au restaurant, on ne commande pas chacun son assiette : on choisit plusieurs plats pour la table, partagés par tous, et le riz arrive souvent à la fin.',
    words: [['烤鸭', 'canard rôti, laqué'], ['火锅', 'fondue chinoise'], ['饺子', 'raviolis'], ['好吃', 'bon, délicieux'], ['服务员', 'serveur, serveuse'], ['买单', 'l’addition']],
    quiz: [
      { q: 'Avec quoi mange-t-on le canard laqué ?', c: ['Des frites', 'De fines crêpes, sauce sucrée, ciboule', 'Du riz frit uniquement'], a: 1, why: 'On roule la peau et la viande dans des crêpes avec 甜面酱, ciboule et concombre.' },
      { q: 'Qu’est-ce qu’un 鸳鸯锅 ?', c: ['Une fondue moitié épicée, moitié douce', 'Un plat de canard', 'Un wok en cuivre'], a: 0, why: 'Les canards mandarins vont par deux : deux bouillons dans une marmite.' },
      { q: 'Dans quoi trempe-t-on traditionnellement les raviolis ?', c: ['Du lait', 'Du vinaigre noir', 'Du miel'], a: 1, why: 'Le vinaigre noir 醋 cù, souvent avec un peu d’ail ou de piment.' },
    ],
  },
  {
    id: 'the', cat: 'cuisine', img: 'theiere', title: 'Le thé', zh: '茶',
    intro: 'La Chine est le berceau du thé, bu depuis des millénaires. Le boire, l’offrir, le préparer : c’est tout un art de vivre.',
    parts: [
      ['Six familles de thé', 'On distingue le thé vert 绿茶 (comme le célèbre 龙井 de Hangzhou), le thé blanc, le thé jaune, le oolong 乌龙茶, le thé « rouge » 红茶 et le thé sombre, comme le 普洱.'],
      ['Rouge, pas noir', 'Attention : ce que nous appelons « thé noir » se dit en chinois 红茶, « thé rouge », d’après la couleur de l’infusion. Le « thé noir » chinois 黑茶 est encore autre chose : un thé fermenté comme le pu’er.'],
      ['Merci avec les doigts', 'Quand quelqu’un vous ressert du thé, on peut le remercier en tapotant deux doigts sur la table. La tradition raconte qu’un empereur voyageant incognito servit le thé à ses compagnons, qui ne pouvaient pas se prosterner sans le trahir.'],
    ],
    fact: 'Le mot « thé » vient du dialecte du Fujian, té, apporté en Europe par les marins hollandais ; le mot « chai » (en russe, en arabe, en hindi) vient du mandarin chá, arrivé par la route de la soie.',
    words: [['茶', 'thé'], ['绿茶', 'thé vert'], ['红茶', 'thé noir (litt. rouge)'], ['杯子', 'tasse, verre'], ['喝', 'boire']],
    quiz: [
      { q: 'Comment dit-on « thé noir » (comme l’Earl Grey) en chinois ?', c: ['黑茶', '红茶', '绿茶'], a: 1, why: '红茶 « thé rouge », d’après la couleur de l’infusion.' },
      { q: 'Que signifie tapoter deux doigts sur la table quand on vous sert ?', c: ['« Assez ! »', '« Merci »', '« C’est trop chaud »'], a: 1, why: 'Un remerciement discret, né d’une légende impériale.' },
      { q: 'D’où vient le mot français « thé » ?', c: ['Du mandarin chá', 'Du dialecte du Fujian té', 'Du japonais'], a: 1, why: 'Via les marchands hollandais qui commerçaient avec le Fujian.' },
    ],
  },
  {
    id: 'table', cat: 'cuisine', img: 'baguettes', title: 'À table : les bonnes manières', zh: '餐桌礼仪',
    intro: 'Le repas est un moment social essentiel. Quelques règles pour être à l’aise à une table chinoise.',
    parts: [
      ['Les baguettes', 'Ne plantez jamais vos baguettes 筷子 debout dans le riz : cela rappelle les bâtons d’encens des offrandes aux morts. Évitez aussi de taper sur le bol ou de pointer quelqu’un avec.'],
      ['Partager et servir', 'Les plats sont au centre, souvent sur un plateau tournant. Il est poli de servir les autres, en commençant par les aînés et les invités. L’hôte insiste souvent pour vous resservir : laisser un peu dans son assiette montre qu’on a été bien nourri.'],
      ['Trinquer et payer', 'On trinque avec 干杯 gānbēi, « verre sec ». Pour l’addition, il est courant de « se battre » pour payer, 抢着买单 ; entre amis jeunes, on partage aussi à parts égales, le 「AA制」.'],
    ],
    fact: 'Pour saluer, on demande parfois 你吃了吗？ « Tu as mangé ? » : ce n’est pas une invitation, juste une façon de dire bonjour.',
    words: [['筷子', 'baguettes'], ['碗', 'bol'], ['干杯', 'santé ! (cul sec)'], ['请客', 'inviter (payer pour les autres)'], ['吃饭', 'manger, prendre un repas']],
    quiz: [
      { q: 'Pourquoi ne faut-il pas planter ses baguettes dans le riz ?', c: ['Cela abîme le riz', 'Cela évoque l’encens offert aux morts', 'C’est réservé aux enfants'], a: 1, why: 'Cela rappelle les bâtons d’encens plantés pour les défunts.' },
      { q: 'Que veut dire 干杯 ?', c: ['« Bon appétit »', '« Santé ! », littéralement « verre sec »', '« L’addition »'], a: 1, why: '干 sec, 杯 verre.' },
      { q: 'Que signifie 你吃了吗？ comme salutation ?', c: ['Une invitation à dîner', 'Simplement « bonjour, ça va ? »', 'Un reproche'], a: 1, why: 'C’est une formule de politesse, pas une vraie question.' },
    ],
  },
  {
    id: 'petitdej', cat: 'cuisine', img: 'baozi', title: 'Le petit-déjeuner chinois', zh: '早饭',
    intro: 'Pas de croissant ni de café : le petit-déjeuner chinois est souvent chaud, salé, et acheté dans la rue en allant au travail.',
    parts: [
      ['Les classiques', 'Un lait de soja chaud 豆浆 avec un beignet allongé 油条 à tremper, des brioches vapeur 包子 farcies, ou un bol de bouillie de riz 粥, garnie de légumes salés ou d’œuf de cane.'],
      ['Dans la rue', 'Le 煎饼果子, crêpe garnie d’œuf, de sauce et d’une galette croustillante, est un délice de Tianjin et de Pékin. Au sud, on mange plutôt des nouilles de riz ou des dim sum.'],
    ],
    fact: 'Le 油条, deux bâtonnets de pâte soudés et frits, aurait été inventé pour « frire » symboliquement le traître Qin Hui et son épouse, accusés d’avoir fait tuer le général Yue Fei au XIIe siècle.',
    words: [['早饭', 'petit-déjeuner'], ['包子', 'brioche vapeur farcie'], ['豆浆', 'lait de soja'], ['鸡蛋', 'œuf'], ['早上', 'le matin']],
    quiz: [
      { q: 'Avec quoi trempe-t-on souvent le 油条 ?', c: ['Du café', 'Du lait de soja', 'De la sauce soja'], a: 1, why: 'Le duo 豆浆油条 est un grand classique.' },
      { q: 'Qu’est-ce qu’un 包子 ?', c: ['Une brioche vapeur farcie', 'Une soupe', 'Un gâteau de riz'], a: 0, why: 'Farci de viande, de légumes ou de pâte sucrée.' },
      { q: 'Qu’est-ce que le 粥 zhōu ?', c: ['Une bouillie de riz', 'Un thé au lait', 'Une crêpe'], a: 0, why: 'Une bouillie (congee) qu’on agrémente de garnitures.' },
    ],
  },

  // ───────────── Savoir-vivre ─────────────
  {
    id: 'face', cat: 'usages', img: 'cadeau', title: 'La « face » et les cadeaux', zh: '面子',
    intro: 'Le 面子 miànzi, la « face », c’est la réputation, la dignité aux yeux des autres. La préserver, pour soi comme pour autrui, guide beaucoup de comportements.',
    parts: [
      ['Faire et perdre la face', 'On évite de contredire quelqu’un publiquement ou de le mettre en difficulté : il « perdrait la face », 丢面子. À l’inverse, on « donne de la face » 给面子 en acceptant une invitation ou en complimentant devant les autres.'],
      ['Modestie', 'À un compliment, on répond traditionnellement 哪里哪里 « où ça, où ça ? », c’est-à-dire « mais non, pas du tout ». Aujourd’hui, un simple 谢谢 est aussi très courant.'],
      ['Offrir', 'On tend et reçoit un cadeau (ou une carte de visite) à deux mains. Le cadeau est souvent refusé poliment une ou deux fois avant d’être accepté, et rarement ouvert devant celui qui l’offre. Évitez l’horloge : 送钟 « offrir une horloge » sonne comme 送终 « accompagner un mourant ».'],
    ],
    fact: 'Ne partagez pas une poire avec un ami ou votre amoureux : 分梨 fēn lí « partager une poire » sonne comme 分离 fēnlí « se séparer » !',
    words: [['面子', 'la face, la réputation'], ['礼物', 'cadeau'], ['客气', 'poli, cérémonieux'], ['不客气', 'de rien'], ['谢谢', 'merci']],
    quiz: [
      { q: 'Pourquoi ne pas offrir une horloge ?', c: ['C’est trop cher', '送钟 sonne comme « accompagner un mourant »', 'Les horloges portent malheur dans les maisons'], a: 1, why: '钟 zhōng / 终 zhōng : 送终 évoque la mort.' },
      { q: 'Comment donne-t-on une carte de visite ?', c: ['D’une seule main, rapidement', 'À deux mains', 'En la posant sur la table'], a: 1, why: 'À deux mains, en signe de respect.' },
      { q: 'Que répond-on traditionnellement à un compliment ?', c: ['哪里哪里', '没关系', '对不起'], a: 0, why: '« Où ça, où ça ? » : une façon modeste de décliner le compliment.' },
    ],
  },
  {
    id: 'noms', cat: 'usages', img: 'tampon', title: 'Noms et façons de s’appeler', zh: '称呼',
    intro: 'En chinois, le nom de famille vient en premier : dans 王小明, 王 est le nom, 小明 le prénom.',
    parts: [
      ['Quelques noms pour un milliard', 'Une centaine de noms de famille couvrent l’immense majorité de la population. 王 Wáng, 李 Lǐ et 张 Zhāng sont les plus répandus, portés chacun par près de cent millions de personnes. Les femmes gardent leur nom après le mariage.'],
      ['老 et 小', 'Entre collègues ou amis, on appelle une personne plus âgée 老 + nom (老王 « vieux Wang », affectueux et respectueux) et une plus jeune 小 + nom (小李).'],
      ['Titres et familles', 'On s’adresse volontiers aux gens par leur fonction : 王老师 « professeur Wang », 李医生 « docteur Li ». Et l’on appelle souvent les inconnus avec des mots de famille : 阿姨 « tante » pour une dame, 叔叔 « oncle », 大哥 « grand frère ».'],
    ],
    fact: 'Les prénoms chinois sont choisis librement pour leur sens et leur sonorité : 明 « lumineux », 伟 « grand », 静 « calme »… Il n’y a pas de liste de prénoms comme en France.',
    words: [['名字', 'prénom, nom'], ['姓', 'nom de famille ; s’appeler (nom)'], ['老师', 'professeur'], ['阿姨', 'tante ; madame'], ['叔叔', 'oncle ; monsieur']],
    quiz: [
      { q: 'Dans 李小龙, quel est le nom de famille ?', c: ['李', '小', '龙'], a: 0, why: 'Le nom vient toujours en premier : 李 Lǐ (c’est Bruce Lee !).' },
      { q: 'Comment appeler affectueusement un collègue plus âgé nommé Wang ?', c: ['小王', '老王', '王小'], a: 1, why: '老 + nom pour un aîné, 小 + nom pour un cadet.' },
      { q: 'Une femme chinoise mariée…', c: ['Prend le nom de son mari', 'Garde son propre nom', 'Combine les deux noms'], a: 1, why: 'Elle garde son nom de famille ; les enfants prennent en général celui du père.' },
    ],
  },
  {
    id: 'nombres', cat: 'usages', img: 'chiffres', title: 'Les nombres porte-bonheur', zh: '吉利数字',
    intro: 'En chinois, les nombres ont des sonorités chargées de sens : certains portent chance, d’autres sont à éviter.',
    parts: [
      ['8, le roi', '八 bā rappelle 发 fā, « faire fortune ». Les numéros de téléphone ou plaques avec des 8 se vendent très cher, et les Jeux olympiques de Pékin se sont ouverts le 8/8/2008 à 20 h 08.'],
      ['4, à éviter', '四 sì ressemble à 死 sǐ, « mourir ». Beaucoup d’immeubles n’ont pas de 4e étage (ni de 14e, 24e…), et l’on évite le 4 dans les cadeaux.'],
      ['6, 9 et 520', '六 liù évoque ce qui « coule » sans accroc (顺 « fluide ») : 666 veut dire « trop fort ! » en ligne. 九 jiǔ sonne comme 久 « longtemps », idéal pour un mariage. Et 520 wǔ èr líng sonne comme 我爱你 : le 20 mai est devenu une fête des amoureux.'],
    ],
    fact: 'Les enveloppes rouges contiennent un montant pair (sauf avec un 4) : 88, 168 (一路发 « fortune tout au long du chemin »), 200…',
    words: [['八', 'huit'], ['四', 'quatre'], ['九', 'neuf'], ['数字', 'chiffre, nombre'], ['我爱你|wǒ ài nǐ', 'je t’aime']],
    quiz: [
      { q: 'Pourquoi le 4 est-il évité ?', c: ['Il sonne comme « mourir »', 'C’est un nombre impair', 'Il est difficile à écrire'], a: 0, why: '四 sì / 死 sǐ.' },
      { q: 'Que veut dire 520 en ligne ?', c: ['« Bonne nuit »', '« Je t’aime »', '« Joyeux anniversaire »'], a: 1, why: 'wǔ èr líng ≈ wǒ ài nǐ.' },
      { q: 'À quelle heure ont commencé les JO de Pékin 2008 ?', c: ['8 h 00', '20 h 08', '18 h 00'], a: 1, why: 'Le 8 août 2008 à 20 h 08 : que des 8 !' },
    ],
  },

  // ───────────── Langue et écriture ─────────────
  {
    id: 'caracteres', cat: 'ecriture', img: 'os', title: 'L’histoire des caractères', zh: '汉字',
    intro: 'L’écriture chinoise est l’une des plus anciennes du monde encore utilisées : ses premières traces ont plus de 3 000 ans.',
    parts: [
      ['Des os aux livres', 'Les plus anciens caractères connus sont gravés sur des carapaces de tortue et des os, pour la divination : c’est le 甲骨文, sous la dynastie Shang. En 221 av. J.-C., le premier empereur, Qin Shi Huang, unifie l’écriture dans tout l’empire.'],
      ['Comment ils sont faits', 'Quelques caractères sont des dessins : 日 le soleil, 月 la lune, 山 la montagne. D’autres combinent des idées : 休 « se reposer », une personne 亻 contre un arbre 木. Mais la grande majorité associe un élément de sens et un élément de son, comme 妈 : 女 « femme » + 马 mǎ (son).'],
      ['Simplifiés et traditionnels', 'Dans les années 1950, la Chine populaire a simplifié environ 2 000 caractères pour faciliter l’alphabétisation : 馬 devient 马, 書 devient 书. Taïwan, Hong Kong et Macao utilisent toujours les caractères traditionnels.'],
    ],
    fact: 'Pour lire un journal, il faut connaître environ 3 000 caractères ; le grand dictionnaire Kangxi (1716) en recense plus de 47 000, dont la plupart ne sont plus utilisés.',
    words: [['汉字', 'caractère chinois'], ['写', 'écrire'], ['字', 'caractère, mot'], ['日', 'soleil, jour'], ['月', 'lune, mois'], ['山', 'montagne']],
    quiz: [
      { q: 'Sur quoi sont gravés les plus anciens caractères ?', c: ['Du papier de riz', 'Des os et carapaces de tortue', 'Des tablettes d’argile'], a: 1, why: 'Le 甲骨文, écriture « sur carapaces et os ».' },
      { q: 'Que représente 休 ?', c: ['Une personne contre un arbre : se reposer', 'Une maison', 'La pluie'], a: 0, why: '亻 (personne) + 木 (arbre).' },
      { q: 'Où utilise-t-on encore les caractères traditionnels ?', c: ['À Pékin', 'À Taïwan et Hong Kong', 'Nulle part'], a: 1, why: 'Ainsi qu’à Macao et dans beaucoup de communautés chinoises à l’étranger.' },
    ],
  },
  {
    id: 'calligraphie', cat: 'ecriture', img: 'pinceau', title: 'La calligraphie', zh: '书法',
    intro: 'En Chine, la calligraphie 书法 « la loi de l’écriture » est considérée comme un art majeur, au même rang que la peinture et la poésie.',
    parts: [
      ['Les quatre trésors du lettré', 'Le 文房四宝 : le pinceau 笔, l’encre 墨 (un bâton qu’on frotte), le papier 纸 et la pierre à encre 砚. Le pinceau souple permet des traits pleins et déliés, impossibles au stylo.'],
      ['Des styles variés', 'Le style régulier 楷书 est celui des manuels ; le style courant 行书 lie les traits, plus rapide ; le style cursif 草书, très libre, devient presque abstrait. Le style des sceaux 篆书 orne encore les tampons.'],
      ['L’ordre des traits', 'Chaque caractère se trace dans un ordre précis : de haut en bas, de gauche à droite, l’horizontal avant le vertical… C’est ce que vous pratiquez dans l’exercice d’écriture de Mandarinette !'],
    ],
    fact: 'Dans les parcs, des retraités écrivent des poèmes au sol avec un grand pinceau trempé dans l’eau : les caractères s’évaporent en quelques minutes, une leçon d’humilité.',
    words: [['书法', 'calligraphie'], ['笔', 'pinceau, stylo'], ['纸', 'papier'], ['写字', 'écrire (des caractères)']],
    quiz: [
      { q: 'Que sont les « quatre trésors du lettré » ?', c: ['Pinceau, encre, papier, pierre à encre', 'Thé, vin, poésie, musique', 'Jade, or, soie, porcelaine'], a: 0, why: '笔墨纸砚.' },
      { q: 'Quel style est le plus libre, presque abstrait ?', c: ['Le style régulier 楷书', 'Le style cursif 草书', 'Le style des sceaux 篆书'], a: 1, why: '草书 « écriture d’herbe ».' },
      { q: 'Avec quoi les retraités écrivent-ils au sol dans les parcs ?', c: ['De la craie', 'De l’eau', 'De la peinture'], a: 1, why: 'Avec un grand pinceau trempé dans l’eau.' },
    ],
  },
  {
    id: 'chengyu', cat: 'ecriture', img: 'grenouille', title: 'Les expressions en quatre caractères', zh: '成语',
    intro: 'Les 成语 chéngyǔ sont des expressions figées, presque toujours de quatre caractères, souvent tirées d’histoires anciennes. Les Chinois les utilisent comme nous utilisons les proverbes.',
    parts: [
      ['Avec des animaux', '对牛弹琴 « jouer du luth pour une vache » : parler à quelqu’un qui ne peut pas comprendre (« donner de la confiture aux cochons »). 画蛇添足 « dessiner un serpent et lui ajouter des pattes » : en faire trop et tout gâcher.'],
      ['Des histoires', '守株待兔 « garder la souche en attendant le lièvre » : un paysan vit un lièvre se tuer contre une souche, et attendit le suivant au lieu de travailler. 井底之蛙 « la grenouille au fond du puits » croit que le ciel n’est pas plus grand que l’ouverture du puits : une personne à l’horizon étroit.'],
      ['Au quotidien', '一石二鸟 « une pierre, deux oiseaux » : faire d’une pierre deux coups. 马马虎虎 « cheval cheval tigre tigre » : comme ci, comme ça, bâclé.'],
    ],
    fact: 'On estime qu’il existe plus de 5 000 chengyu courants ; bien les placer dans une conversation impressionne toujours vos interlocuteurs !',
    words: [['成语', 'expression figée (chengyu)'], ['马马虎虎|mǎmǎhūhū', 'comme ci comme ça'], ['一石二鸟|yī shí èr niǎo', 'faire d’une pierre deux coups'], ['画蛇添足|huà shé tiān zú', 'en faire trop']],
    quiz: [
      { q: 'Que signifie 对牛弹琴 ?', c: ['Être très musicien', 'Parler à quelqu’un qui ne peut pas comprendre', 'Travailler à la ferme'], a: 1, why: '« Jouer du luth pour une vache ».' },
      { q: 'La « grenouille au fond du puits » 井底之蛙 désigne…', c: ['Quelqu’un à l’horizon étroit', 'Un bon nageur', 'Une personne patiente'], a: 0, why: 'Elle croit que le ciel est tout petit.' },
      { q: 'Comment dit-on « comme ci, comme ça » ?', c: ['马马虎虎|mǎmǎhūhū', '一石二鸟', '画蛇添足'], a: 0, why: 'Littéralement « cheval cheval tigre tigre ».' },
    ],
  },

  // ───────────── Villes, peuples et langues ─────────────
  {
    id: 'geographie', cat: 'pays', img: 'montagnes', title: 'Un pays-continent', zh: '地理',
    intro: 'Avec 9,6 millions de km², la Chine est grande comme dix-sept fois la France, et compte environ 1,4 milliard d’habitants. Elle est divisée en 23 provinces 省, cinq régions autonomes, quatre municipalités (Pékin, Shanghai, Tianjin, Chongqing) et deux régions administratives spéciales : Hong Kong et Macao.',
    parts: [
      ['Deux grands fleuves', 'Le 长江 Chángjiāng « long fleuve », que nous appelons Yangtsé, coule sur 6 300 km : c’est le plus long d’Asie. Plus au nord, le 黄河 Huánghé, le fleuve Jaune, chargé de limons, a vu naître la civilisation chinoise ; on l’appelle la « rivière mère ».'],
      ['Du toit du monde à la mer', 'Le relief descend comme un escalier, d’ouest en est : 西高东低 « haut à l’ouest, bas à l’est ». À l’ouest, le plateau tibétain et l’Everest, 珠穆朗玛峰 ; au nord, les déserts et les steppes ; à l’est, les grandes plaines et les côtes, où vit la plus grande partie de la population.'],
      ['Le nord et le sud', 'Une ligne passant par les monts Qinling 秦岭 sépare deux mondes. Au nord 北方, climat sec, hivers glacials, et l’on mange du blé : nouilles, raviolis, pains vapeur. Au sud 南方, climat humide, rizières, et le riz 米饭 à chaque repas.'],
    ],
    fact: 'Malgré ses 5 000 km d’est en ouest, toute la Chine vit à l’heure de Pékin 北京时间 : en hiver, au Xinjiang, le soleil se lève vers 10 h du matin !',
    words: [['中国', 'la Chine'], ['地图', 'carte (géographique)'], ['长江', 'le Yangtsé'], ['黄河', 'le fleuve Jaune'], ['北方', 'le nord'], ['南方', 'le sud'], ['省', 'province'], ['河', 'rivière, fleuve']],
    quiz: [
      { q: 'Quel est le plus long fleuve de Chine ?', c: ['Le fleuve Jaune 黄河', 'Le Yangtsé 长江', 'Le Mékong'], a: 1, why: '长江 Chángjiāng, 6 300 km, le plus long d’Asie.' },
      { q: 'Combien de fuseaux horaires utilise la Chine ?', c: ['Un seul', 'Trois', 'Cinq'], a: 0, why: 'Tout le pays suit l’heure de Pékin 北京时间.' },
      { q: 'Que mange-t-on traditionnellement plutôt dans le nord ?', c: ['Du riz', 'Du blé : nouilles, raviolis, pains', 'Du maïs'], a: 1, why: 'Le nord cultive le blé, le sud le riz.' },
    ],
  },
  {
    id: 'villes', cat: 'pays', img: 'gratteciel', title: 'Les grandes villes', zh: '城市',
    intro: 'La Chine compte plus de cent villes de plus d’un million d’habitants. Leurs noms ont souvent un sens : 北京 Běijīng, c’est la « capitale du Nord », 南京 Nánjīng la « capitale du Sud », 上海 Shànghǎi « sur la mer ».',
    parts: [
      ['Pékin, la capitale', '北京 est la capitale depuis près de 600 ans. On y visite la Cité interdite 故宫 Gùgōng, palais des empereurs Ming et Qing, la place Tian’anmen 天安门, le temple du Ciel, et l’on se promène dans les 胡同, ruelles traditionnelles bordées de maisons à cour carrée.'],
      ['Shanghai, la vitrine', '上海, la plus grande ville du pays, avec près de 25 millions d’habitants, est son cœur économique. Le long du fleuve, le Bund 外滩 aligne ses bâtiments des années 1920 face aux gratte-ciel de Pudong 浦东 Pǔdōng, dont la tour de Shanghai, 632 mètres.'],
      ['Et bien d’autres', '西安 Xī’ān, ancienne capitale au départ de la route de la Soie, garde l’armée de terre cuite 兵马俑. 成都 Chéngdū est la ville des pandas et du piment. 广州 Guǎngzhōu (Canton) est le berceau de la cuisine cantonaise. 深圳 Shēnzhèn, simple bourg en 1980, est devenue une métropole de 17 millions d’habitants et la capitale de l’électronique.'],
    ],
    fact: 'Un dicton célèbre vante deux villes voisines : 上有天堂，下有苏杭 « au ciel il y a le paradis, sur terre il y a Suzhou et Hangzhou », pour leurs canaux, leurs jardins et le lac de l’Ouest 西湖.',
    words: [['城市', 'ville'], ['首都', 'capitale'], ['北京', 'Pékin'], ['上海', 'Shanghai'], ['南京', 'Nankin'], ['西安', 'Xi’an'], ['广州', 'Canton'], ['香港', 'Hong Kong']],
    quiz: [
      { q: 'Que signifie 北京 ?', c: ['La ville du nord', 'La capitale du Nord', 'La montagne du nord'], a: 1, why: '北 nord, 京 capitale. Et 南京 : capitale du Sud.' },
      { q: 'Quelle ville était un simple bourg en 1980 ?', c: ['Shenzhen 深圳', 'Xi’an 西安', 'Pékin 北京'], a: 0, why: 'Zone économique spéciale dès 1980, elle a grandi à une vitesse record.' },
      { q: 'Où voir l’armée de terre cuite ?', c: ['À Shanghai', 'À Xi’an', 'À Canton'], a: 1, why: 'Les 兵马俑 bīngmǎyǒng, près de Xi’an, gardent le tombeau du premier empereur.' },
    ],
  },
  {
    id: 'ethnies', cat: 'pays', img: 'motifs', title: 'Les 56 ethnies', zh: '民族',
    intro: 'La Chine reconnaît officiellement 56 ethnies, 民族. Les Han 汉族 forment environ 91 % de la population ; les 55 autres, les « minorités nationales » 少数民族, réunissent plus de 120 millions de personnes, presque deux fois la population de la France.',
    parts: [
      ['Les Han', 'Les Han tirent leur nom de la dynastie Han (206 av. J.-C. – 220). C’est de là que viennent les mots 汉字 « caractères des Han » et 汉语 « langue des Han », le chinois.'],
      ['Quelques minorités', 'Les Zhuang 壮族, la plus nombreuse avec près de 20 millions de personnes, vivent surtout au Guangxi. Les Hui 回族 sont musulmans et parlent chinois. Les Ouïghours 维吾尔族 au Xinjiang parlent une langue turque. Les Tibétains 藏族, les Mongols 蒙古族 (et leur yourte 蒙古包), les Miao 苗族, célèbres pour leurs parures d’argent… chacun a sa langue, ses costumes et ses fêtes.'],
      ['Des langues sur les billets', 'Cinq régions autonomes portent le nom d’une minorité : Mongolie-Intérieure, Xinjiang, Tibet, Guangxi et Ningxia. Regardez un billet de banque chinois : en plus du chinois et du pinyin, il porte des inscriptions en mongol, tibétain, ouïghour et zhuang.'],
    ],
    fact: 'Au Yunnan, les Dai 傣族 fêtent leur Nouvel An en avril avec la fête de l’eau 泼水节 : tout le monde s’asperge joyeusement, car l’eau porte bonheur.',
    words: [['民族', 'ethnie, nationalité'], ['汉族', 'les Han'], ['少数民族', 'minorité ethnique'], ['蒙古包', 'yourte'], ['语言', 'langue'], ['衣服', 'vêtements']],
    quiz: [
      { q: 'Combien d’ethnies la Chine reconnaît-elle officiellement ?', c: ['12', '56', '100'], a: 1, why: 'Les Han et 55 minorités nationales.' },
      { q: 'Quelle est la minorité la plus nombreuse ?', c: ['Les Zhuang 壮族', 'Les Mongols 蒙古族', 'Les Tibétains 藏族'], a: 0, why: 'Près de 20 millions de Zhuang, surtout au Guangxi.' },
      { q: 'Que fait-on à la fête de l’eau des Dai ?', c: ['On nage dans le fleuve', 'On s’asperge d’eau pour se porter bonheur', 'On boit de l’eau de source'], a: 1, why: '泼水节 pōshuǐjié : « la fête où l’on jette de l’eau ».' },
    ],
  },
  {
    id: 'dialectes', cat: 'pays', img: 'bulles', title: 'Mandarin, cantonais et dialectes', zh: '方言',
    intro: 'Le chinois que vous apprenez est le 普通话 « langue commune », fondé sur la prononciation de Pékin. On l’appelle 国语 à Taïwan et 华语 à Singapour. Mais à côté, on parle en Chine des dizaines de 方言, souvent incompréhensibles entre eux.',
    parts: [
      ['Une famille de langues', 'Les linguistes distinguent une dizaine de grands groupes. Le mandarin domine le nord et le sud-ouest. Au sud-est, on parle le wu 吴语 (Shanghai), le cantonais 粤语 (Canton, Hong Kong), le min 闽语 (Fujian, Taïwan), le hakka 客家话… Ils sont aussi différents entre eux que le français, l’italien et l’espagnol.'],
      ['Le cantonais', 'Parlé par environ 80 millions de personnes et par beaucoup de Chinois d’outre-mer, le cantonais compte six tons et garde des sons anciens disparus du mandarin. 你好 s’y prononce « néih hóu ». Des mots comme dim sum, wok ou kung-fu nous viennent de lui.'],
      ['Une seule écriture', 'Ce qui unit tout le monde, ce sont les caractères : un Pékinois et un Cantonais ne se comprennent pas à l’oral, mais lisent les mêmes caractères. C’est pourquoi presque toutes les émissions de télévision sont sous-titrées !'],
    ],
    fact: 'Le mot « thé » vient du min du Fujian, où 茶 se dit « tê » : les marchands hollandais l’y ont rapporté. Les Portugais, eux, passaient par Canton et Macao, d’où leur « chá », proche du mandarin chá.',
    words: [['普通话', 'mandarin standard'], ['方言', 'dialecte'], ['汉语', 'langue chinoise'], ['中文', 'chinois (langue)'], ['广东话|Guǎngdōnghuà', 'cantonais'], ['听不懂', 'ne pas comprendre (à l’oral)']],
    quiz: [
      { q: 'Sur quelle prononciation le 普通话 est-il fondé ?', c: ['Celle de Shanghai', 'Celle de Pékin', 'Celle de Canton'], a: 1, why: 'La prononciation de Pékin et la grammaire des œuvres modernes.' },
      { q: 'Pourquoi la télévision chinoise est-elle presque toujours sous-titrée ?', c: ['Pour les sourds uniquement', 'Parce que les dialectes diffèrent mais les caractères sont communs', 'C’est obligatoire pour la publicité'], a: 1, why: 'Tout le monde lit les mêmes caractères, même sans se comprendre à l’oral.' },
      { q: 'D’où vient le mot français « thé » ?', c: ['Du cantonais', 'Du min du Fujian', 'Du japonais'], a: 1, why: '« tê » en min, rapporté par les Hollandais.' },
    ],
  },

  // ───────────── Histoire, pensée et arts ─────────────
  {
    id: 'dynasties', cat: 'histoire', img: 'palais', title: 'Les grandes dynasties', zh: '朝代',
    intro: 'Pendant plus de deux mille ans, la Chine a été gouvernée par des familles impériales successives, les dynasties 朝代. Leurs noms reviennent sans cesse quand on parle d’art, de cuisine ou de langue.',
    parts: [
      ['L’unification', 'En 221 av. J.-C., le roi de Qin unifie les royaumes rivaux et devient le premier empereur, 秦始皇 Qín Shǐhuáng : il unifie l’écriture, les poids et mesures, et se fait enterrer avec l’armée de terre cuite. Le nom « Chine » viendrait d’ailleurs de Qin.'],
      ['Han et Tang, les âges d’or', 'Les Han 汉朝 (206 av. J.-C. – 220) ouvrent la route de la Soie et donnent leur nom au peuple et à la langue. Les Tang 唐朝 (618–907), cosmopolites et raffinés, sont l’âge d’or de la poésie : les quartiers chinois du monde s’appellent encore 唐人街 « rue des gens des Tang ».'],
      ['Des Song à la République', 'Les Song 宋朝 inventent la monnaie de papier et fleurissent dans les arts. Puis viennent les Yuan 元朝 mongols de Kubilai Khan, les Ming 明朝 qui bâtissent la Cité interdite et la Grande Muraille en briques, et enfin les Qing 清朝 mandchous. Le dernier empereur, Puyi, abdique en 1912 : la République est proclamée.'],
    ],
    fact: 'Pour s’y retrouver, les écoliers chinois apprennent une comptine des dynasties, un peu comme nous la liste des rois de France.',
    words: [['朝代', 'dynastie'], ['皇帝', 'empereur'], ['历史', 'histoire'], ['古代', 'l’Antiquité, autrefois'], ['唐朝', 'dynastie Tang'], ['明朝', 'dynastie Ming']],
    quiz: [
      { q: 'Qui fut le premier empereur de Chine ?', c: ['Qin Shi Huang 秦始皇', 'Kubilai Khan', 'Puyi'], a: 0, why: 'Il unifie la Chine en 221 av. J.-C.' },
      { q: 'Quelle dynastie est l’âge d’or de la poésie ?', c: ['Les Qing', 'Les Tang', 'Les Yuan'], a: 1, why: 'Li Bai et Du Fu vivaient sous les Tang (618–907).' },
      { q: 'En quelle année le dernier empereur abdique-t-il ?', c: ['1789', '1912', '1949'], a: 1, why: 'Puyi abdique en 1912 : fin de l’empire.' },
    ],
  },
  {
    id: 'inventions', cat: 'histoire', img: 'boussole', title: 'Les quatre grandes inventions', zh: '四大发明',
    intro: 'Les Chinois retiennent « quatre grandes inventions » 四大发明 qui ont changé le monde : le papier, l’imprimerie, la poudre et la boussole.',
    parts: [
      ['Le papier et l’imprimerie', 'Vers l’an 105, Cai Lun 蔡伦 perfectionne la fabrication du papier 纸 à partir d’écorces et de chiffons. L’imprimerie à planches de bois apparaît sous les Tang ; vers 1040, Bi Sheng 毕昇 invente les caractères mobiles en terre cuite, quatre siècles avant Gutenberg.'],
      ['La poudre', 'En cherchant un élixir d’immortalité, des alchimistes taoïstes découvrent un mélange qui explose : la poudre, 火药 « remède de feu ». Elle sert d’abord aux feux d’artifice et aux pétards, puis aux armes.'],
      ['La boussole', 'Les premières « boussoles » sont des cuillères en pierre aimantée posées sur une plaque : la cuillère tourne et indique le sud ! En chinois, la boussole s’appelle d’ailleurs 指南针 « l’aiguille qui montre le sud ». Elle a guidé les grandes expéditions maritimes.'],
    ],
    fact: 'On doit aussi à la Chine la soie 丝绸, la porcelaine (en anglais, « china » veut dire porcelaine !), le cerf-volant, la brouette et le thé.',
    words: [['发明', 'inventer, invention'], ['纸', 'papier'], ['印刷', 'imprimer'], ['火药', 'poudre à canon'], ['指南针', 'boussole'], ['丝绸', 'soie']],
    quiz: [
      { q: 'Que signifie littéralement 指南针 ?', c: ['L’aiguille qui montre le nord', 'L’aiguille qui montre le sud', 'La pierre magique'], a: 1, why: '指 montrer, 南 sud, 针 aiguille.' },
      { q: 'Que cherchaient les alchimistes qui ont découvert la poudre ?', c: ['Un élixir d’immortalité', 'De l’or', 'Un remède contre la toux'], a: 0, why: 'D’où son nom 火药 « remède de feu ».' },
      { q: 'Laquelle n’est PAS l’une des quatre grandes inventions ?', c: ['Le papier', 'La boussole', 'La porcelaine'], a: 2, why: 'Les quatre : papier, imprimerie, poudre et boussole.' },
    ],
  },
  {
    id: 'poesie', cat: 'histoire', img: 'rouleau', title: 'La poésie des Tang', zh: '唐诗',
    intro: 'Les petits Chinois apprennent par cœur des poèmes vieux de plus de mille ans. Les plus célèbres datent de la dynastie Tang, l’âge d’or de la poésie : un recueil en rassemble trois cents, le 唐诗三百首.',
    parts: [
      ['Li Bai et Du Fu', 'Li Bai 李白, le « poète immortel », chante le vin, la lune et la liberté ; Du Fu 杜甫, le « poète historien », décrit les souffrances de son temps. Leurs poèmes sont courts, souvent quatre vers de cinq ou sept caractères, rimés et rythmés par les tons.'],
      ['Un poème à lire', 'Voici 春晓 « L’aube de printemps » de Meng Haoran : 春眠不觉晓 « au printemps, le sommeil ne voit pas venir l’aube », 处处闻啼鸟 « partout on entend chanter les oiseaux », 夜来风雨声 « la nuit, bruit du vent et de la pluie », 花落知多少 « combien de fleurs sont tombées ? »'],
      ['Toujours vivante', 'Les vers des Tang sont partout : dans les manuels, les chansons, les publicités et même les conversations. Pour encourager quelqu’un à voir plus loin, on cite 更上一层楼 « monter encore d’un étage », tiré d’un poème de Wang Zhihuan.'],
    ],
    fact: 'Le poème 静夜思 de Li Bai, sur la lune et le mal du pays, est sans doute le plus connu de Chine : presque tous les Chinois peuvent le réciter.',
    words: [['诗', 'poème, poésie'], ['诗人', 'poète'], ['春天', 'printemps'], ['花', 'fleur'], ['鸟', 'oiseau'], ['背', 'réciter par cœur']],
    quiz: [
      { q: 'Combien de caractères compte souvent un vers des Tang ?', c: ['Cinq ou sept', 'Douze', 'Un seul'], a: 0, why: 'Les vers de cinq 五言 ou sept 七言 caractères.' },
      { q: 'Quel poète est surnommé le « poète immortel » ?', c: ['Du Fu', 'Li Bai', 'Confucius'], a: 1, why: 'Li Bai 李白, poète du vin et de la lune.' },
      { q: 'Que signifie 更上一层楼 ?', c: ['Déménager', 'Monter encore d’un étage : progresser', 'Acheter un appartement'], a: 1, why: 'On l’emploie pour encourager à aller plus loin.' },
    ],
  },
  {
    id: 'philosophie', cat: 'histoire', img: 'yinyang', title: 'Confucius et le Tao', zh: '儒家和道家',
    intro: 'Deux grandes sagesses, nées il y a 2 500 ans, imprègnent encore la culture chinoise : la pensée de Confucius, tournée vers la société, et le taoïsme, tourné vers la nature.',
    parts: [
      ['Confucius', 'Confucius, 孔子 Kǒngzǐ « maître Kong », enseignait la vertu, l’étude et le respect des relations : parents et enfants, aînés et cadets, souverain et sujets. La piété filiale 孝 et l’amour de l’étude restent des valeurs centrales. Ses paroles sont réunies dans les 论语, les « Entretiens ».'],
      ['Le Tao', 'Le taoïsme, attribué à Laozi 老子, cherche à vivre en harmonie avec le 道 « la Voie », l’ordre naturel des choses. Il prône la simplicité et le « non-agir » 无为 : ne pas forcer, comme l’eau qui contourne les obstacles et finit par user la pierre.'],
      ['Le yin et le yang', 'Le symbole du 阴阳 montre deux forces opposées et complémentaires : le yin (sombre, doux, féminin) et le yang (clair, actif, masculin). Chacune contient un peu de l’autre. Cette idée d’équilibre se retrouve dans la cuisine, la médecine et le tai-chi.'],
    ],
    fact: 'La première phrase des Entretiens est célèbre : 学而时习之，不亦说乎 « Étudier et réviser régulièrement, n’est-ce pas une joie ? » Exactement ce que vous faites avec Mandarinette !',
    words: [['孔子', 'Confucius'], ['老子', 'Laozi'], ['学习', 'étudier'], ['老师', 'professeur'], ['阴阳', 'yin et yang'], ['孝', 'piété filiale']],
    quiz: [
      { q: 'Que veut dire 孔子 ?', c: ['Le roi Kong', 'Maître Kong', 'Le fils de Kong'], a: 1, why: '子 est ici un titre de respect : « maître ».' },
      { q: 'Que prône le taoïsme ?', c: ['L’harmonie avec la nature et le « non-agir »', 'La conquête militaire', 'Le commerce'], a: 0, why: 'Suivre la Voie 道, sans forcer.' },
      { q: 'Dans le yin et le yang, chaque moitié…', c: ['Combat l’autre jusqu’à la détruire', 'Contient un peu de l’autre', 'Est toujours plus grande'], a: 1, why: 'D’où le petit point de couleur opposée dans chaque moitié.' },
    ],
  },
  {
    id: 'kungfu', cat: 'histoire', img: 'cinema', title: 'Kung-fu, tai-chi et cinéma', zh: '功夫',
    intro: 'Le mot 功夫 gōngfu signifie d’abord « effort, temps passé à travailler » : on peut avoir du kung-fu en calligraphie ou en cuisine ! En Occident, il désigne les arts martiaux chinois, les 武术.',
    parts: [
      ['Shaolin et Wudang', 'Le monastère de Shaolin 少林寺, dans le Henan, est réputé pour ses moines guerriers bouddhistes. Les monts Wudang, eux, sont associés aux arts martiaux taoïstes, plus souples et intérieurs.'],
      ['Le tai-chi', 'Le 太极拳 se pratique lentement, en enchaînant des mouvements fluides avec la respiration. Chaque matin, dans les parcs, des groupes de tous âges le pratiquent pour la santé et la sérénité.'],
      ['Sur grand écran', 'Bruce Lee 李小龙 a fait connaître le kung-fu au monde entier dans les années 1970, puis Jackie Chan 成龙 l’a mêlé à la comédie. Le « wuxia » 武侠, récit de chevaliers errants, a donné des films comme Tigre et Dragon, et des romans lus par des centaines de millions de lecteurs.'],
    ],
    fact: 'Le nom chinois de Jackie Chan, 成龙, signifie « devenir dragon », comme dans l’expression 望子成龙 que l’on a vue avec le dragon !',
    words: [['功夫', 'kung-fu ; effort, temps'], ['武术', 'arts martiaux'], ['太极拳', 'tai-chi'], ['电影', 'film, cinéma'], ['练习', 's’entraîner']],
    quiz: [
      { q: 'Que veut dire d’abord 功夫 ?', c: ['Combat', 'Effort, temps passé à travailler', 'Dragon'], a: 1, why: 'On peut avoir du « kung-fu » dans n’importe quel art.' },
      { q: 'Où se trouve le célèbre monastère des moines guerriers ?', c: ['À Shaolin, dans le Henan', 'À Pékin', 'À Hong Kong'], a: 0, why: 'Le 少林寺, fondé il y a 1 500 ans.' },
      { q: 'Comment se pratique le tai-chi ?', c: ['Très vite, en sautant', 'Lentement, avec des mouvements fluides', 'Avec des armes uniquement'], a: 1, why: 'Lentement, en lien avec la respiration.' },
    ],
  },
  {
    id: 'jeux', cat: 'histoire', img: 'mahjong', title: 'Mah-jong, go et échecs chinois', zh: '棋牌',
    intro: 'Dans les parcs, les salons de thé et les maisons, les jeux de société sont une passion chinoise : on y joue en famille, entre voisins, souvent bruyamment !',
    parts: [
      ['Le mah-jong', 'Le 麻将 se joue à quatre avec 144 tuiles ornées de caractères, de bambous et de cercles. Il faut former des combinaisons, un peu comme au rami. Le claquement des tuiles qu’on mélange est le son typique des soirées du Nouvel An.'],
      ['Le go', 'Le 围棋 « jeu d’encerclement » oppose pierres noires et blanches sur un plateau de 19 × 19 lignes. Ses règles sont simples, mais il est si profond qu’il fut l’un des derniers jeux où l’homme battait l’ordinateur, jusqu’en 2016.'],
      ['Les échecs chinois', 'Le 象棋 se joue sur les intersections, avec une « rivière » au milieu du plateau. On y trouve des éléphants, des canons et un général enfermé dans son palais. Les retraités y jouent sur les trottoirs, entourés de spectateurs qui commentent chaque coup.'],
    ],
    fact: 'Dans le go, on ne prend pas les pierres en sautant dessus : on les encercle. Le but est de contrôler le plus de territoire.',
    words: [['麻将', 'mah-jong'], ['围棋', 'jeu de go'], ['象棋', 'échecs chinois'], ['玩', 's’amuser, jouer'], ['赢', 'gagner'], ['输', 'perdre']],
    quiz: [
      { q: 'À combien joue-t-on au mah-jong ?', c: ['À deux', 'À quatre', 'À huit'], a: 1, why: 'Quatre joueurs autour de la table.' },
      { q: 'Que signifie 围棋, le nom du go ?', c: ['Jeu d’encerclement', 'Jeu des pierres noires', 'Jeu de l’empereur'], a: 0, why: '围 encercler, 棋 jeu de plateau.' },
      { q: 'Qu’y a-t-il au milieu du plateau d’échecs chinois ?', c: ['Une montagne', 'Une rivière', 'Un palais'], a: 1, why: 'La rivière 楚河汉界 sépare les deux camps.' },
    ],
  },

  // ───────────── Symboles et société ─────────────
  {
    id: 'zodiaque', cat: 'symboles', img: 'cheval', title: 'Le zodiaque chinois', zh: '生肖',
    intro: 'Chaque année lunaire est associée à l’un des 12 animaux du zodiaque, 生肖. On demande souvent 你属什么？ « De quel signe es-tu ? », une façon discrète de deviner l’âge.',
    parts: [
      ['Douze animaux', 'Dans l’ordre : 鼠 rat, 牛 bœuf, 虎 tigre, 兔 lapin, 龙 dragon, 蛇 serpent, 马 cheval, 羊 chèvre, 猴 singe, 鸡 coq, 狗 chien, 猪 cochon. Le cycle se répète tous les 12 ans ; 2026 est une année du Cheval, 2027 sera celle de la Chèvre.'],
      ['La grande course', 'Selon la légende, l’Empereur de Jade organisa une course pour choisir les animaux. Le rat, malin, monta sur le dos du bœuf et sauta à l’arrivée juste avant lui : voilà pourquoi il est le premier.'],
      ['L’année de son signe', 'L’année de son propre signe, 本命年, passe pour une année délicate : on porte alors du rouge, souvent des chaussettes ou une ceinture, pour se protéger.'],
    ],
    fact: 'Le chat n’est pas dans le zodiaque : selon la légende, le rat avait promis de le réveiller pour la course… et a « oublié ». Depuis, chats et rats sont ennemis.',
    words: [['属', 'être né sous le signe de'], ['鼠', '1. rat'], ['牛', '2. bœuf'], ['虎', '3. tigre'], ['兔', '4. lapin'], ['龙', '5. dragon'], ['蛇', '6. serpent'], ['马', '7. cheval'], ['羊', '8. chèvre, mouton'], ['猴', '9. singe'], ['鸡', '10. coq'], ['狗', '11. chien'], ['猪', '12. cochon'], ['猫', 'chat (absent du zodiaque !)']],
    quiz: [
      { q: 'Quel animal est le premier du zodiaque ?', c: ['Le dragon', 'Le rat', 'Le bœuf'], a: 1, why: 'Il a gagné la course en sautant du dos du bœuf.' },
      { q: 'Que demande 你属什么？', c: ['« Quel est ton métier ? »', '« De quel signe es-tu ? »', '« Où habites-tu ? »'], a: 1, why: '属 shǔ : appartenir à (un signe).' },
      { q: 'Que porte-t-on pendant son 本命年 ?', c: ['Du blanc', 'Du rouge', 'Du vert'], a: 1, why: 'Le rouge protège pendant l’année de son signe.' },
    ],
  },
  {
    id: 'dragon', cat: 'symboles', img: 'dragon', title: 'Le dragon et les couleurs', zh: '龙',
    intro: 'Rien à voir avec le monstre des légendes européennes : le dragon chinois 龙 est bienveillant, symbole de puissance, de sagesse et de bonne fortune.',
    parts: [
      ['Le dragon', 'Il commande la pluie et les eaux, essentielles pour les récoltes. Emblème de l’empereur, il est partout dans les palais. Les Chinois se disent parfois 龙的传人, « les descendants du dragon », et les parents ambitieux 望子成龙 « espèrent voir leur fils devenir dragon ».'],
      ['Le rouge et le blanc', 'Le rouge 红 est la couleur de la joie, de la chance et des mariages (la mariée portait traditionnellement du rouge). Le blanc 白, lui, est la couleur du deuil, portée aux funérailles.'],
      ['Jaune et vert', 'Le jaune 黄 était la couleur réservée à l’empereur : les toits de la Cité interdite sont jaunes. Et attention au vert : « porter un chapeau vert » 戴绿帽子 signifie être trompé par son conjoint !'],
    ],
    fact: 'Dans la danse du dragon, au Nouvel An, une dizaine de danseurs portent un long dragon sur des perches et le font onduler à la poursuite d’une perle.',
    words: [['龙', 'dragon'], ['红色', 'rouge'], ['白色', 'blanc'], ['黄色', 'jaune'], ['绿色', 'vert']],
    quiz: [
      { q: 'Le dragon chinois est plutôt…', c: ['Un monstre à combattre', 'Un symbole bienveillant de puissance et de chance', 'Un animal de compagnie'], a: 1, why: 'Il apporte la pluie et symbolise le pouvoir impérial.' },
      { q: 'Quelle couleur porte-t-on traditionnellement aux funérailles ?', c: ['Le rouge', 'Le blanc', 'Le jaune'], a: 1, why: 'Le blanc est la couleur du deuil.' },
      { q: 'Que veut dire « porter un chapeau vert » ?', c: ['Être riche', 'Être trompé par son conjoint', 'Être écologiste'], a: 1, why: '戴绿帽子 : un cadeau à ne jamais faire !' },
    ],
  },
  {
    id: 'muraille', cat: 'symboles', img: 'muraille', title: 'La Grande Muraille', zh: '长城',
    intro: 'Le 长城 « long mur » est le monument le plus célèbre de Chine, construit et reconstruit pendant plus de deux mille ans pour protéger l’empire des peuples du nord.',
    parts: [
      ['Pas un mur, mais des murs', 'Il s’agit en fait de nombreux tronçons, bâtis par différentes dynasties. Les parties en briques que visitent les touristes, près de Pékin, datent surtout de la dynastie Ming (1368–1644). Au total, toutes époques confondues, on compte plus de 20 000 km.'],
      ['Un mythe tenace', 'Non, la Grande Muraille n’est pas visible à l’œil nu depuis la Lune, ni même facilement depuis l’orbite : elle est longue, mais étroite, et de la couleur du paysage.'],
    ],
    fact: 'Un vers de Mao est devenu un dicton : 不到长城非好汉, « qui n’est pas allé à la Grande Muraille n’est pas un vrai brave ».',
    words: [['长城', 'la Grande Muraille'], ['长', 'long'], ['旅游', 'faire du tourisme'], ['爬山', 'faire de la randonnée en montagne']],
    quiz: [
      { q: 'De quelle dynastie datent surtout les parties visitées près de Pékin ?', c: ['Qin', 'Ming', 'Tang'], a: 1, why: 'Dynastie Ming, 1368–1644.' },
      { q: 'Voit-on la Grande Muraille depuis la Lune ?', c: ['Oui, facilement', 'Non, c’est un mythe', 'Seulement la nuit'], a: 1, why: 'Elle est bien trop étroite.' },
      { q: 'Que signifie 长城 ?', c: ['Le long mur', 'La grande ville', 'La porte du nord'], a: 0, why: '长 long, 城 rempart, ville fortifiée.' },
    ],
  },
  {
    id: 'panda', cat: 'symboles', img: 'panda', title: 'Le panda géant', zh: '大熊猫',
    intro: 'Le 大熊猫 « grand ours-chat » est l’emblème national et un ambassadeur de la Chine dans le monde entier.',
    parts: [
      ['Un gros mangeur de bambou', 'Il vit dans les forêts de montagne du Sichuan, du Shaanxi et du Gansu. Bien qu’il soit un carnivore par son anatomie, il se nourrit presque exclusivement de bambou, et passe jusqu’à la moitié de sa journée à manger.'],
      ['La diplomatie du panda', 'La Chine prête des pandas aux zoos étrangers en signe d’amitié. En France, le zoo de Beauval en accueille depuis 2012 : en 2017 y est né Yuan Meng, le premier panda né en France.'],
    ],
    fact: 'Son nom chinois se lit « ours-chat » (熊 ours, 猫 chat), mais le panda est bien un ours. Dans l’ordre inverse, 猫熊, c’est le nom utilisé à Taïwan !',
    words: [['熊猫', 'panda'], ['猫', 'chat'], ['动物', 'animal'], ['可爱', 'mignon'], ['动物园', 'zoo']],
    quiz: [
      { q: 'Que mange principalement le panda ?', c: ['Du poisson', 'Du bambou', 'Des fruits'], a: 1, why: 'Presque exclusivement du bambou.' },
      { q: 'Que veut dire 熊猫 mot à mot ?', c: ['Ours-chat', 'Chat noir', 'Ours blanc'], a: 0, why: '熊 xióng ours, 猫 māo chat.' },
      { q: 'Où est né le premier panda né en France ?', c: ['Au zoo de Vincennes', 'Au zoo de Beauval', 'À Lyon'], a: 1, why: 'Yuan Meng, né à Beauval en 2017.' },
    ],
  },
  {
    id: 'quotidien', cat: 'symboles', img: 'telephone', title: 'La Chine d’aujourd’hui au quotidien', zh: '日常生活',
    intro: 'Paiement par QR code, trains à grande vitesse, danse sur les places : quelques images de la vie quotidienne dans la Chine contemporaine.',
    parts: [
      ['Tout avec son téléphone', 'Dans les villes, on paie presque tout en scannant un QR code avec 微信 WeChat ou 支付宝 Alipay, même chez le marchand de légumes. Le téléphone sert aussi à commander ses repas livrés 外卖, à louer un vélo ou à appeler un taxi.'],
      ['Le train à grande vitesse', 'Le 高铁 forme le plus grand réseau de trains à grande vitesse du monde, plus de 40 000 km : Pékin–Shanghai se fait en un peu plus de quatre heures.'],
      ['La danse des places', 'Le soir, sur les places et dans les parcs, des groupes, souvent de retraitées, dansent en musique : c’est le 广场舞 « danse de la place ». On y croise aussi des joueurs de mah-jong 麻将 et des pratiquants de tai-chi 太极拳.'],
    ],
    fact: 'Au parc, des parents affichent parfois les profils de leurs enfants célibataires (âge, métier, taille…) pour leur trouver un conjoint : c’est le « coin des mariages ».',
    words: [['手机', 'téléphone portable'], ['高铁', 'train à grande vitesse'], ['外卖', 'repas livré'], ['公园', 'parc'], ['跳舞', 'danser']],
    quiz: [
      { q: 'Comment paie-t-on le plus souvent en ville ?', c: ['En chèques', 'Avec un QR code sur le téléphone', 'Uniquement en espèces'], a: 1, why: 'Avec WeChat Pay ou Alipay.' },
      { q: 'Qu’est-ce que le 广场舞 ?', c: ['Une danse collective sur les places', 'Une fête nationale', 'Un sport de combat'], a: 0, why: 'La « danse de la place », très populaire chez les retraités.' },
      { q: 'Que commande-t-on avec 外卖 ?', c: ['Un taxi', 'Des repas livrés', 'Un billet de train'], a: 1, why: '外卖 wàimài : la livraison de repas.' },
    ],
  },
]
