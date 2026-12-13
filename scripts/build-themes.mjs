// Listes par thème : classe les mots du vocabulaire d'après leurs traductions françaises.
// Usage : node scripts/build-themes.mjs  →  public/data/themes.json
// { themes: [{ id, label, zh, icon, words: [id…] }] }
import { readFileSync, writeFileSync } from 'node:fs'

const vocab = JSON.parse(readFileSync('public/data/hsk.json', 'utf8'))

// Mots-clés : un sens du mot doit COMMENCER par l'un d'eux (ou être exactement lui),
// pour éviter les faux amis (« pomme de terre » oui, « tomber dans les pommes » non).
// `chars` : mots chinois ajoutés d'office ; `not` : exclus.
const THEMES = [
  {
    id: 'nourriture', label: 'Nourriture et boissons', zh: '饮食', icon: 'utensils',
    kw: ['nourriture', 'aliment', 'repas', 'petit-déjeuner', 'petit déjeuner', 'déjeuner', 'dîner', 'manger', 'boire', 'boisson', 'pain', 'riz', 'nouilles', 'raviolis', 'baozi', 'jiaozi', 'viande', 'poisson', 'poulet', 'porc', 'bœuf', 'boeuf', 'mouton', 'canard', 'œuf', 'oeuf', 'légume', 'fruit', 'pomme', 'poire', 'banane', 'orange', 'raisin', 'pastèque', 'melon', 'fraise', 'pêche', 'citron', 'tomate', 'pomme de terre', 'carotte', 'chou', 'oignon', 'ail', 'gingembre', 'piment', 'champignon', 'tofu', 'soupe', 'thé', 'café', 'lait', 'jus', 'bière', 'vin', 'alcool', 'eau minérale', 'sucre', 'sel', 'poivre', 'vinaigre', 'sauce', 'huile', 'gâteau', 'biscuit', 'bonbon', 'chocolat', 'glace', 'dessert', 'cuisine', 'cuisiner', 'cuire', 'restaurant', 'cantine', 'menu', 'plat', 'baguettes', 'bol', 'assiette', 'tasse', 'verre', 'cuillère', 'fourchette', 'couteau', 'saveur', 'goût', 'sucré', 'salé', 'épicé', 'amer', 'acide', 'délicieux', 'avoir faim', 'faim', 'soif', 'avoir soif', 'hamburger', 'pizza', 'sandwich', 'fromage', 'beurre', 'crevette', 'crabe', 'grain', 'céréale', 'farine', 'maïs', 'blé', 'cacahuète', 'noix', 'miel', 'yaourt', 'snack', 'en-cas', 'goûter', 'nourrir', 'affamé', 'serveur', 'cuisinier', 'chef cuisinier', 'commander (un plat)', 'appétit'],
    chars: ['吃', '喝', '饭', '菜', '米饭', '面条', '饺子', '包子', '馒头', '茶', '咖啡', '牛奶', '水果', '苹果', '香蕉', '鸡蛋', '面包', '饿', '渴', '饭馆', '餐厅', '早饭', '午饭', '晚饭', '好吃', '好喝', '筷子', '碗', '杯子', '盘子', '西瓜', '葡萄', '啤酒', '果汁', '肉', '鱼', '鸡', '羊肉', '牛肉', '猪肉', '汤', '糖', '盐', '甜', '咸', '辣', '酸', '苦', '饼干', '蛋糕', '冰淇淋', '饮料', '菜单', '点菜', '服务员', '厨房', '做饭', '口味', '味道'],
    not: ['吃亏', '吃力', '吃惊', '喝彩', '饭碗', '铁饭碗', '醋意', '吃醋'],
  },
  {
    id: 'transports', label: 'Transports et voyages', zh: '交通', icon: 'bus',
    kw: ['voiture', 'automobile', 'auto', 'taxi', 'bus', 'autobus', 'autocar', 'train', 'métro', 'tramway', 'avion', 'aéroport', 'gare', 'station', 'arrêt de bus', 'vélo', 'bicyclette', 'moto', 'bateau', 'navire', 'port', 'billet', 'ticket', 'voyage', 'voyager', 'touriste', 'tourisme', 'passeport', 'visa', 'valise', 'bagage', 'conduire', 'chauffeur', 'conducteur', 'permis de conduire', 'route', 'autoroute', 'rue', 'carrefour', 'feu rouge', 'feux de circulation', 'circulation', 'embouteillage', 'trafic', 'parking', 'se garer', 'garer', 'monter (en voiture', 'prendre (un moyen de transport', 'décoller', 'atterrir', 'vol ', 'pilote', 'carte (géographique)', 'plan (de ville)', 'carte routière', 'hôtel', 'réserver', 'réservation', 'départ', 'arrivée', 'partir en voyage', 'ceinture de sécurité', 'essence', 'station-service', 'pneu', 'roue', 'transport', 'navette', 'ferry', 'croisière', 'guide touristique', 'excursion', 'vacances', 'pont', 'tunnel', 'quai', 'escale', 'trajet', 'itinéraire'],
    chars: ['车', '汽车', '出租车', '公共汽车', '公交车', '火车', '地铁', '飞机', '机场', '火车站', '自行车', '船', '票', '旅游', '旅行', '开车', '坐', '骑', '司机', '路', '马路', '护照', '行李', '行李箱', '宾馆', '酒店', '地图', '交通', '堵车', '停车场', '加油站', '高铁', '起飞', '降落', '航班', '签证', '导游', '车站', '出发', '到达'],
    not: ['车间', '路线', '思路', '道路'],
  },
  {
    id: 'famille', label: 'Famille et relations', zh: '家庭', icon: 'users',
    kw: ['famille', 'père', 'mère', 'papa', 'maman', 'parents', 'fils', 'fille (enfant)', 'fille', 'enfant', 'bébé', 'frère', 'sœur', 'soeur', 'grand-père', 'grand-mère', 'grands-parents', 'petit-fils', 'petite-fille', 'oncle', 'tante', 'cousin', 'cousine', 'neveu', 'nièce', 'mari', 'épouse', 'femme (épouse)', 'conjoint', 'époux', 'mariage', 'se marier', 'marié', 'divorce', 'divorcer', 'fiancé', 'fiancée', 'petit ami', 'petite amie', 'amoureux', 'amour', 'aimer', 'ami', 'amie', 'amitié', 'camarade', 'voisin', 'collègue', 'invité', 'beau-père', 'belle-mère', 'gendre', 'belle-fille', 'beau-frère', 'belle-sœur', 'aîné', 'cadet', 'jumeaux', 'jumeau', 'ancêtre', 'génération', 'parent (famille)', 'proche (parent)', 'membre de la famille', 'ménage', 'foyer', 'naître', 'naissance', 'anniversaire', 'veuf', 'veuve', 'orphelin', 'adopter', 'élever (un enfant)', 'relation', 'connaissance (personne)'],
    chars: ['家', '家人', '家庭', '爸爸', '妈妈', '父亲', '母亲', '哥哥', '姐姐', '弟弟', '妹妹', '儿子', '女儿', '孩子', '爷爷', '奶奶', '丈夫', '妻子', '朋友', '男朋友', '女朋友', '结婚', '离婚', '叔叔', '阿姨', '老公', '老婆', '宝宝', '兄弟', '姐妹', '亲戚', '邻居', '同事', '同学', '生日'],
    not: ['国家', '大家', '专家', '作家', '画家', '科学家', '家具', '家务', '回家'],
  },
  {
    id: 'nombres', label: 'Chiffres et quantités', zh: '数字', icon: 'hash',
    kw: ['zéro', 'un', 'une', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'vingt', 'trente', 'cent', 'mille', 'dix mille', 'cent millions', 'million', 'milliard', 'nombre', 'numéro', 'chiffre', 'moitié', 'demi', 'double', 'triple', 'quart', 'pourcentage', 'pour cent', 'pourcent', 'dizaine', 'douzaine', 'centaine', 'millier', 'quantité', 'compter', 'calculer', 'calcul', 'addition', 'soustraction', 'multiplication', 'division', 'total', 'somme', 'mètre', 'kilomètre', 'centimètre', 'kilogramme', 'kilo', 'gramme', 'litre', 'tonne', 'premier', 'deuxième', 'second', 'troisième', 'dernier', 'impair', 'pair', 'fraction', 'décimal', 'virgule', 'moyenne', 'maximum', 'minimum', 'chaque', 'plusieurs', 'quelques', 'combien'],
    chars: ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '百', '千', '万', '亿', '零', '两', '半', '第', '几', '多少', '号', '号码', '数', '数字', '公里', '米', '公斤', '斤', '倍', '双', '对', '个', '些', '每'],
    not: ['一起', '一样', '一定', '一直', '一般', '一切', '一下', '一点儿', '十分', '万一', '千万', '三明治', '一会儿', '统一', '唯一', '一边', '一共'],
    exact: true,
  },
  {
    id: 'ville', label: 'Ville et lieux', zh: '城市', icon: 'building',
    kw: ['ville', 'village', 'capitale', 'quartier', 'centre-ville', 'banlieue', 'rue', 'avenue', 'place', 'parc', 'jardin public', 'magasin', 'boutique', 'supermarché', 'marché', 'centre commercial', 'banque', 'poste', 'bureau de poste', 'hôpital', 'pharmacie', 'école', 'université', 'bibliothèque', 'musée', 'cinéma', 'théâtre', 'stade', 'gymnase', 'piscine', 'église', 'temple', 'mosquée', 'zoo', 'bâtiment', 'immeuble', 'gratte-ciel', 'tour', 'mairie', 'commissariat', 'police', 'pompier', 'hôtel', 'restaurant', 'café (lieu)', 'bar', 'boulangerie', 'librairie', 'usine', 'entreprise', 'bureau', 'sortie', 'entrée', 'ascenseur', 'escalier', 'trottoir', 'pont', 'carrefour', 'coin (de rue)', 'adresse', 'lieu', 'endroit', 'urbain', 'citadin', 'municipal', 'province', 'district', 'arrondissement', 'cité', 'mur', 'porte', 'en face', 'à côté', 'près de', 'loin'],
    chars: ['城市', '北京', '上海', '商店', '超市', '银行', '医院', '学校', '大学', '图书馆', '公园', '饭店', '邮局', '电影院', '博物馆', '体育馆', '楼', '大楼', '街', '街道', '附近', '中心', '广场', '市场', '机场', '火车站', '宾馆', '书店', '药店', '公司', '工厂', '城', '农村', '首都', '地址', '对面', '旁边', '左边', '右边', '前边', '后边', '东', '西', '南', '北'],
    not: [],
  },
  {
    id: 'metiers', label: 'Métiers et travail', zh: '职业', icon: 'briefcase',
    kw: ['travail', 'travailler', 'métier', 'profession', 'emploi', 'employé', 'employeur', 'patron', 'chef', 'directeur', 'manager', 'gérant', 'secrétaire', 'professeur', 'enseignant', 'instituteur', 'médecin', 'docteur', 'infirmier', 'infirmière', 'dentiste', 'pharmacien', 'avocat', 'juge', 'policier', 'pompier', 'soldat', 'militaire', 'ingénieur', 'architecte', 'ouvrier', 'paysan', 'agriculteur', 'fermier', 'pêcheur', 'cuisinier', 'serveur', 'serveuse', 'vendeur', 'commerçant', 'marchand', 'homme d\'affaires', 'chauffeur', 'pilote', 'journaliste', 'reporter', 'écrivain', 'auteur', 'artiste', 'peintre', 'musicien', 'chanteur', 'acteur', 'actrice', 'danseur', 'photographe', 'scientifique', 'chercheur', 'chercheuse', 'programmeur', 'comptable', 'guide', 'traducteur', 'interprète', 'coiffeur', 'facteur', 'agent', 'fonctionnaire', 'technicien', 'mécanicien', 'électricien', 'menuisier', 'boucher', 'boulanger', 'bénévole', 'stagiaire', 'stage', 'collègue', 'salaire', 'paye', 'embaucher', 'recruter', 'licencier', 'démissionner', 'retraite', 'chômage', 'chômeur', 'entretien d\'embauche', 'carrière', 'promotion', 'heures supplémentaires', 'réunion', 'bureau', 'entreprise', 'société (entreprise)', 'compagnie', 'usine', 'contrat', 'client', 'gestion', 'gérer', 'diriger', 'expert', 'spécialiste', 'professionnel', 'président (d\'entreprise)', 'PDG', 'cadre', 'personnel', 'équipe', 'atelier', 'métiers'],
    chars: ['工作', '上班', '下班', '老师', '医生', '大夫', '护士', '律师', '警察', '司机', '服务员', '工人', '农民', '经理', '老板', '记者', '演员', '歌手', '作家', '画家', '科学家', '工程师', '职业', '公司', '同事', '工资', '面试', '会议', '秘书', '导游', '厨师', '售货员', '校长', '教授', '员工', '职员', '退休', '加班', '招聘'],
    not: [],
  },
  {
    id: 'corps', label: 'Corps et santé', zh: '身体', icon: 'heart-pulse',
    kw: ['corps', 'tête', 'visage', 'figure', 'œil', 'yeux', 'oreille', 'nez', 'bouche', 'dent', 'langue (organe)', 'lèvre', 'cou', 'gorge', 'épaule', 'bras', 'main', 'doigt', 'ongle', 'poitrine', 'ventre', 'estomac', 'dos', 'jambe', 'genou', 'pied', 'peau', 'cheveu', 'cheveux', 'barbe', 'sourcil', 'cœur', 'poumon', 'foie', 'rein', 'sang', 'os', 'muscle', 'cerveau', 'santé', 'malade', 'maladie', 'tomber malade', 'médecin', 'hôpital', 'médicament', 'remède', 'pilule', 'fièvre', 'rhume', 'grippe', 'toux', 'tousser', 'douleur', 'avoir mal', 'mal de tête', 'blessure', 'blessé', 'se blesser', 'soigner', 'guérir', 'traitement', 'opération (chirurgicale)', 'chirurgie', 'injection', 'piqûre', 'vaccin', 'virus', 'infection', 'allergie', 'cancer', 'diabète', 'tension artérielle', 'pouls', 'symptôme', 'diagnostic', 'ordonnance', 'patient', 'infirmier', 'pharmacie', 'se reposer', 'repos', 'sommeil', 'dormir', 'fatigué', 'fatigue', 'sport', 'exercice physique', 'maigrir', 'grossir', 'poids', 'taille (corps)', 'enceinte', 'grossesse', 'vomir', 'diarrhée', 'saigner', 'respirer', 'respiration', 'transpirer', 'sueur', 'hygiène', 'se laver', 'brosser les dents', 'physique', 'corporel'],
    chars: ['身体', '头', '眼睛', '耳朵', '鼻子', '嘴', '牙', '手', '脚', '腿', '肚子', '脸', '头发', '心', '生病', '病', '感冒', '发烧', '疼', '药', '医生', '医院', '健康', '咳嗽', '休息', '累', '睡觉', '锻炼', '运动', '胖', '瘦', '护士', '受伤'],
    not: ['重', '手机', '手表', '头发型', '心情', '小心', '关心', '放心', '担心', '开心', '伤心', '中心', '点心', '耐心', '手续'],
  },
  {
    id: 'temps', label: 'Temps et calendrier', zh: '时间', icon: 'calendar',
    kw: ['temps (durée)', 'heure', 'minute', 'seconde', 'instant', 'moment', 'jour', 'journée', 'aujourd\'hui', 'hier', 'demain', 'après-demain', 'avant-hier', 'matin', 'matinée', 'midi', 'après-midi', 'soir', 'soirée', 'nuit', 'minuit', 'aube', 'crépuscule', 'semaine', 'week-end', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche', 'mois', 'janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre', 'an', 'année', 'siècle', 'décennie', 'époque', 'saison', 'printemps', 'été', 'automne', 'hiver', 'calendrier', 'date', 'fête', 'nouvel an', 'festival', 'vacances', 'jour férié', 'anniversaire', 'horloge', 'montre', 'réveil', 'tôt', 'tard', 'en retard', 'à l\'heure', 'maintenant', 'bientôt', 'toujours', 'jamais', 'souvent', 'parfois', 'autrefois', 'passé', 'futur', 'avenir', 'présent', 'récemment', 'dernièrement', 'actuellement', 'désormais', 'pendant', 'durée', 'quotidien', 'hebdomadaire', 'mensuel', 'annuel', 'quand', 'lorsque', 'auparavant', 'ensuite', 'dorénavant'],
    chars: ['时间', '时候', '小时', '分钟', '点', '今天', '明天', '昨天', '早上', '上午', '中午', '下午', '晚上', '星期', '周末', '月', '年', '今年', '明年', '去年', '春节', '春天', '夏天', '秋天', '冬天', '现在', '以前', '以后', '刚才', '马上', '已经', '天', '日', '号', '周', '季节', '节日', '假期', '手表', '钟'],
    not: ['点心', '天气', '天空', '日本'],
  },
  {
    id: 'nature', label: 'Animaux, nature et météo', zh: '自然', icon: 'leaf',
    kw: ['animal', 'chien', 'chat', 'oiseau', 'poisson', 'cheval', 'vache', 'bœuf', 'mouton', 'chèvre', 'cochon', 'porc', 'poule', 'coq', 'canard', 'lapin', 'souris', 'rat', 'tigre', 'lion', 'éléphant', 'singe', 'panda', 'ours', 'loup', 'renard', 'serpent', 'dragon', 'tortue', 'grenouille', 'insecte', 'abeille', 'papillon', 'fourmi', 'moustique', 'mouche', 'araignée', 'baleine', 'dauphin', 'requin', 'aigle', 'pigeon', 'moineau', 'girafe', 'zèbre', 'cerf', 'chameau', 'âne', 'plante', 'arbre', 'fleur', 'herbe', 'feuille', 'forêt', 'bois (forêt)', 'bambou', 'rose', 'pin', 'montagne', 'colline', 'rivière', 'fleuve', 'lac', 'mer', 'océan', 'plage', 'île', 'désert', 'vallée', 'cascade', 'volcan', 'source', 'pierre', 'rocher', 'sable', 'terre', 'sol', 'ciel', 'soleil', 'lune', 'étoile', 'nuage', 'pluie', 'pleuvoir', 'neige', 'neiger', 'vent', 'tempête', 'typhon', 'orage', 'tonnerre', 'éclair', 'brouillard', 'glace', 'température', 'chaud', 'froid', 'frais', 'humide', 'sec', 'temps (météo)', 'météo', 'climat', 'arc-en-ciel', 'tremblement de terre', 'séisme', 'inondation', 'sécheresse', 'nature', 'naturel', 'environnement', 'écologie', 'pollution', 'paysage', 'campagne', 'champ', 'saison'],
    chars: ['动物', '狗', '猫', '鸟', '鱼', '马', '牛', '羊', '猪', '鸡', '熊猫', '老虎', '花', '草', '树', '山', '河', '湖', '海', '天气', '下雨', '下雪', '雨', '雪', '风', '刮风', '晴', '阴', '云', '太阳', '月亮', '星星', '冷', '热', '暖和', '凉快', '气温', '环境', '自然', '植物', '森林', '公园'],
    not: ['马上', '牛奶', '马虎', '风格', '风景', '花钱', '花费'],
  },
  {
    id: 'maison', label: 'Maison et objets', zh: '家居', icon: 'house',
    kw: ['maison', 'appartement', 'logement', 'domicile', 'chambre', 'salon', 'cuisine (pièce)', 'salle de bain', 'toilettes', 'WC', 'balcon', 'fenêtre', 'porte', 'mur', 'plafond', 'sol (plancher)', 'plancher', 'toit', 'escalier', 'clé', 'serrure', 'meuble', 'table', 'chaise', 'lit', 'canapé', 'sofa', 'armoire', 'placard', 'étagère', 'bureau (meuble)', 'tiroir', 'miroir', 'lampe', 'lumière', 'ampoule', 'rideau', 'tapis', 'coussin', 'oreiller', 'couverture', 'drap', 'serviette', 'savon', 'shampooing', 'dentifrice', 'brosse à dents', 'peigne', 'parapluie', 'réfrigérateur', 'frigo', 'télévision', 'téléviseur', 'climatiseur', 'climatisation', 'ventilateur', 'chauffage', 'machine à laver', 'four', 'micro-ondes', 'cuisinière', 'aspirateur', 'boîte', 'sac', 'panier', 'bouteille', 'seau', 'ciseaux', 'aiguille', 'fil', 'corde', 'outil', 'marteau', 'clou', 'vis', 'objet', 'chose (objet)', 'meubles', 'ménage', 'faire le ménage', 'nettoyer', 'ranger', 'balayer', 'laver', 'louer (un logement)', 'loyer', 'déménager', 'voisin', 'jardin', 'cour', 'électroménager', 'poubelle', 'ordures', 'déchets'],
    chars: ['家', '房子', '房间', '卧室', '客厅', '厨房', '洗手间', '厕所', '门', '窗户', '桌子', '椅子', '床', '沙发', '电视', '电视机', '冰箱', '空调', '灯', '钥匙', '伞', '杯子', '碗', '盘子', '东西', '打扫', '搬家', '洗衣机', '毛巾', '镜子', '衣柜', '箱子', '包', '垃圾'],
    not: ['国家', '大家', '专家', '作家'],
  },
  {
    id: 'ecole', label: 'École et études', zh: '学习', icon: 'graduation-cap',
    kw: ['école', 'étudier', 'étude', 'études', 'apprendre', 'apprentissage', 'élève', 'étudiant', 'étudiante', 'écolier', 'professeur', 'enseignant', 'maître', 'enseigner', 'cours', 'leçon', 'classe', 'salle de classe', 'devoir', 'devoirs', 'exercice', 'examen', 'test', 'concours', 'note (scolaire)', 'diplôme', 'licence', 'master', 'doctorat', 'université', 'lycée', 'collège', 'école primaire', 'maternelle', 'bibliothèque', 'livre', 'manuel', 'cahier', 'stylo', 'crayon', 'gomme', 'règle', 'papier', 'dictionnaire', 'mot', 'phrase', 'caractère', 'grammaire', 'vocabulaire', 'prononciation', 'lire', 'lecture', 'écrire', 'écriture', 'réviser', 'révision', 'préparer (une leçon)', 'question', 'réponse', 'répondre', 'expliquer', 'comprendre', 'connaissance', 'savoir', 'science', 'mathématiques', 'physique', 'chimie', 'biologie', 'histoire', 'géographie', 'littérature', 'langue', 'chinois', 'anglais', 'français', 'semestre', 'trimestre', 'rentrée', 'bourse', 'thèse', 'mémoire', 'recherche', 'laboratoire', 'tableau noir', 'craie', 'cartable', 'camarade de classe', 'directeur d\'école', 'proviseur', 'éducation', 'enseignement', 'pédagogie', 'scolaire', 'académique'],
    chars: ['学习', '学生', '学校', '老师', '上课', '下课', '课', '课文', '作业', '考试', '书', '本子', '笔', '铅笔', '字典', '词典', '汉字', '汉语', '中文', '英语', '法语', '教室', '大学', '中学', '小学', '同学', '读', '写', '复习', '预习', '问题', '回答', '练习', '图书馆', '毕业', '成绩', '研究生', '博士', '硕士', '教育', '校长', '数学', '历史'],
    not: ['等'],
  },
  {
    id: 'vetements', label: 'Vêtements et achats', zh: '购物', icon: 'shopping-bag',
    kw: ['vêtement', 'vêtements', 'habit', 'habits', 'chemise', 'chemisier', 't-shirt', 'pull', 'veste', 'manteau', 'blouson', 'costume', 'pantalon', 'jean', 'jupe', 'robe', 'short', 'chaussette', 'chaussure', 'chaussures', 'basket', 'botte', 'sandale', 'chapeau', 'casquette', 'écharpe', 'gant', 'cravate', 'ceinture', 'sous-vêtement', 'pyjama', 'maillot de bain', 'uniforme', 'lunettes', 'montre', 'bijou', 'bague', 'collier', 'boucle d\'oreille', 'sac à main', 'porte-monnaie', 'portefeuille', 'mode', 'style', 'taille (vêtement)', 'porter (un vêtement)', 'mettre (un vêtement)', 'enlever (un vêtement)', 'essayer (un vêtement)', 'acheter', 'achat', 'vendre', 'vente', 'faire les courses', 'faire du shopping', 'magasin', 'boutique', 'supermarché', 'marché', 'prix', 'cher', 'bon marché', 'pas cher', 'réduction', 'remise', 'soldes', 'promotion', 'payer', 'paiement', 'argent', 'monnaie', 'yuan', 'euro', 'dollar', 'centime', 'carte bancaire', 'carte de crédit', 'espèces', 'facture', 'reçu', 'caisse', 'caissier', 'client', 'marchander', 'rembourser', 'échanger', 'livraison', 'commander', 'en ligne', 'coton', 'soie', 'laine', 'cuir', 'tissu'],
    chars: ['衣服', '裤子', '裙子', '鞋', '帽子', '袜子', '衬衫', '外套', '大衣', '毛衣', '穿', '戴', '买', '卖', '钱', '块', '元', '毛', '角', '贵', '便宜', '商店', '超市', '打折', '付钱', '信用卡', '购物', '网购', '眼镜', '手表', '颜色', '试', '件', '条', '双'],
    not: [],
  },
  {
    id: 'loisirs', label: 'Sports et loisirs', zh: '爱好', icon: 'bike',
    kw: ['sport', 'faire du sport', 'football', 'basket-ball', 'basketball', 'volley-ball', 'tennis', 'ping-pong', 'tennis de table', 'badminton', 'baseball', 'golf', 'natation', 'nager', 'courir', 'course à pied', 'jogging', 'randonnée', 'escalade', 'ski', 'skier', 'patin', 'patinage', 'vélo', 'cyclisme', 'yoga', 'boxe', 'arts martiaux', 'kung-fu', 'taï-chi', 'tai-chi', 'gymnastique', 'danse', 'danser', 'chanter', 'chanson', 'musique', 'concert', 'instrument', 'piano', 'guitare', 'violon', 'tambour', 'film', 'cinéma', 'regarder un film', 'spectacle', 'théâtre', 'opéra', 'jeu', 'jouer', 'jeu vidéo', 'échecs', 'cartes (à jouer)', 'photo', 'photographie', 'prendre une photo', 'peinture', 'peindre', 'dessin', 'dessiner', 'calligraphie', 'lecture', 'loisir', 'passe-temps', 'hobby', 'divertissement', 's\'amuser', 'amusant', 'match', 'compétition', 'championnat', 'champion', 'équipe', 'joueur', 'entraîneur', 's\'entraîner', 'entraînement', 'victoire', 'défaite', 'score', 'but', 'ballon', 'balle', 'raquette', 'olympique', 'jeux olympiques', 'pêche', 'pêcher', 'camping', 'pique-nique', 'fête', 'soirée', 'karaoké', 'voyage', 'vacances', 'promenade', 'se promener', 'parc d\'attractions', 'zoo', 'musée', 'exposition', 'collection', 'collectionner', 'jardinage', 'tricot', 'cuisine'],
    chars: ['运动', '踢足球', '足球', '打篮球', '篮球', '游泳', '跑步', '爬山', '跳舞', '唱歌', '音乐', '电影', '看电影', '玩', '游戏', '比赛', '照相', '照片', '画', '画画', '爱好', '兴趣', '旅游', '散步', '乒乓球', '网球', '羽毛球', '太极拳', '书法', '钢琴', '吉他'],
    not: ['目的', '节'],
  },
  {
    id: 'emotions', label: 'Émotions et caractère', zh: '情感', icon: 'smile',
    kw: ['heureux', 'joyeux', 'content', 'gai', 'joie', 'bonheur', 'triste', 'tristesse', 'malheureux', 'en colère', 'colère', 'fâché', 'se fâcher', 'énervé', 'irrité', 'furieux', 'peur', 'avoir peur', 'effrayé', 'craindre', 'crainte', 'inquiet', 'inquiétude', 's\'inquiéter', 'anxieux', 'angoisse', 'nerveux', 'stressé', 'stress', 'calme', 'tranquille', 'détendu', 'surpris', 'surprise', 'étonné', 'étonnement', 'déçu', 'déception', 'jaloux', 'jalousie', 'fier', 'fierté', 'honte', 'avoir honte', 'gêné', 'timide', 'embarrassé', 'ennuyé', 's\'ennuyer', 'ennui', 'seul', 'solitude', 'amour', 'aimer', 'haïr', 'haine', 'détester', 'émotion', 'sentiment', 'humeur', 'émouvoir', 'ému', 'touché', 'enthousiaste', 'enthousiasme', 'passionné', 'patient', 'patience', 'impatient', 'gentil', 'aimable', 'sympathique', 'méchant', 'cruel', 'honnête', 'sincère', 'menteur', 'mentir', 'généreux', 'avare', 'paresseux', 'travailleur', 'diligent', 'courageux', 'courage', 'lâche', 'modeste', 'humble', 'arrogant', 'orgueilleux', 'poli', 'impoli', 'drôle', 'sérieux', 'optimiste', 'pessimiste', 'confiant', 'confiance', 'personnalité', 'tempérament', 'satisfait', 'insatisfait', 'reconnaissant', 'gratitude', 'regretter', 'regret', 'désolé', 'pleurer', 'larme', 'rire', 'sourire', 'soupirer', 'espoir', 'espérer', 'désespoir', 'souhaiter', 'envie', 'intéressé', 'curieux', 'curiosité', 'émotif', 'sensible', 'têtu', 'obstiné', 'doux', 'tendre', 'froid (caractère)', 'chaleureux', 'intelligent', 'malin', 'bête', 'stupide', 'naïf'],
    chars: ['高兴', '快乐', '开心', '难过', '伤心', '生气', '害怕', '担心', '着急', '紧张', '放心', '满意', '失望', '感动', '激动', '幸福', '舒服', '爱', '喜欢', '讨厌', '哭', '笑', '心情', '感情', '性格', '热情', '认真', '耐心', '友好', '聪明', '可爱', '奇怪', '无聊', '孤独', '骄傲', '害羞', '后悔', '羡慕', '吃惊', '吃醋'],
    not: ['不客气'],
  },
  {
    id: 'couleurs', label: 'Couleurs et formes', zh: '颜色', icon: 'palette',
    kw: ['couleur', 'rouge', 'jaune', 'bleu', 'vert', 'blanc', 'noir', 'violet', 'gris', 'marron', 'brun', 'doré', 'argenté', 'pourpre', 'bleu clair', 'bleu foncé', 'rose (couleur)', 'orange (couleur)', 'clair (couleur)', 'foncé', 'forme', 'rond', 'carré', 'triangle', 'cercle', 'rectangle', 'courbe', 'pointu'],
    chars: ['颜色', '红', '红色', '黄', '黄色', '蓝', '蓝色', '绿', '绿色', '白', '白色', '黑', '黑色', '紫色', '粉色', '灰色', '橙色', '咖啡色', '棕色', '金色', '银色', '圆', '方', '形状'],
    not: [],
  },
  {
    id: 'pays', label: 'Pays et langues', zh: '国家', icon: 'globe',
    kw: ['pays', 'nation', 'national', 'nationalité', 'étranger', 'international', 'monde', 'mondial', 'continent', 'Chine', 'chinois', 'France', 'français', 'Angleterre', 'Royaume-Uni', 'anglais', 'britannique', 'États-Unis', 'Amérique', 'américain', 'Japon', 'japonais', 'Corée', 'coréen', 'Allemagne', 'allemand', 'Espagne', 'espagnol', 'Italie', 'italien', 'Russie', 'russe', 'Inde', 'indien', 'Canada', 'canadien', 'Australie', 'australien', 'Brésil', 'Mexique', 'Afrique', 'africain', 'Europe', 'européen', 'Asie', 'asiatique', 'Arabie', 'arabe', 'Égypte', 'Thaïlande', 'Vietnam', 'Singapour', 'Taïwan', 'Hong Kong', 'Macao', 'Pékin', 'Beijing', 'Shanghai', 'Canton', 'Guangzhou', 'langue', 'langage', 'dialecte', 'mandarin', 'cantonais', 'traduire', 'traduction', 'interprète', 'drapeau', 'frontière', 'ambassade', 'ambassadeur', 'diplomatie', 'gouvernement', 'capitale', 'province', 'peuple', 'ethnie', 'minorité', 'culture', 'tradition', 'traditionnel', 'coutume'],
    chars: ['国', '国家', '中国', '美国', '英国', '法国', '德国', '日本', '韩国', '俄罗斯', '外国', '世界', '汉语', '中文', '英语', '法语', '语言', '北京', '上海', '欧洲', '亚洲', '非洲', '翻译', '文化', '外语'],
    not: [],
  },
  {
    id: 'tech', label: 'Communication et technologie', zh: '科技', icon: 'smartphone',
    kw: ['téléphone', 'téléphone portable', 'portable', 'smartphone', 'appeler', 'téléphoner', 'appel', 'message', 'SMS', 'texto', 'e-mail', 'courriel', 'courrier', 'lettre (courrier)', 'envoyer', 'recevoir', 'ordinateur', 'internet', 'en ligne', 'site web', 'site internet', 'réseau', 'wifi', 'logiciel', 'application', 'appli', 'programme', 'programmation', 'données', 'fichier', 'télécharger', 'clavier', 'souris (ordinateur)', 'écran', 'imprimante', 'imprimer', 'photocopie', 'caméra', 'appareil photo', 'vidéo', 'télévision', 'radio', 'journal', 'magazine', 'presse', 'médias', 'nouvelles', 'information', 'informations', 'actualité', 'publicité', 'technologie', 'technique', 'science', 'scientifique', 'électricité', 'électrique', 'électronique', 'machine', 'robot', 'intelligence artificielle', 'numérique', 'digital', 'mot de passe', 'compte', 'batterie', 'recharger', 'chargeur', 'satellite', 'communication', 'communiquer', 'contacter', 'contact', 'numéro de téléphone', 'discuter', 'bavarder', 'conversation'],
    chars: ['电话', '手机', '打电话', '电脑', '网', '上网', '网站', '网络', '短信', '信', '电子邮件', '邮件', '发', '电视', '新闻', '报纸', '杂志', '照相机', '电', '科学', '技术', '科技', '机器', '密码', '充电', '微信', '视频', '聊天', '联系'],
    not: ['送', '受到', '收', '称', '收到'],
  },
]

const norm = (s) => s.toLowerCase().normalize('NFC').trim()
const res = THEMES.map((t) => ({ ...t, kw: t.kw.map(norm), set: new Set() }))

function matches(t, gloss) {
  const g = norm(gloss).replace(/^\([^)]*\)\s*/, '') // « (familier) papa » → « papa »
  return t.kw.some((k) => {
    if (t.exact) return g === k
    return g === k || g.startsWith(k + ',') || g.startsWith(k + ' (') || g.startsWith(k + ';') || (k.includes(' ') && g.startsWith(k + ' '))
  })
}

for (const r of vocab) {
  const glosses = r.f.slice(0, 3)
  const level = r.n ?? r.o ?? 7
  for (const t of res) {
    if (t.not?.includes(r.h)) continue
    if (t.chars.includes(r.h)) {
      t.set.add(r.h)
      continue
    }
    // Les chengyu et expressions longues restent hors des listes
    if ([...r.h].length >= 4 && level >= 5) continue
    // Le premier sens doit correspondre (ou au moins deux sens) : 后 « arrière, descendant » n'est pas un mot de famille
    const hits = glosses.filter((g) => matches(t, g)).length
    if (matches(t, glosses[0]) || hits >= 2) t.set.add(r.h)
  }
}

const order = new Map(vocab.map((r, i) => [r.h, [r.n ?? r.o ?? 8, r.q ?? 99999, i]]))
const cmp = (a, b) => {
  const x = order.get(a), y = order.get(b)
  return x[0] - y[0] || x[1] - y[1] || x[2] - y[2]
}
if (process.env.WHY) for (const t of res) for (const w of process.env.WHY.split(',')) if (t.set.has(w)) { const r = vocab.find((x) => x.h === w); console.log(t.id, w, r.f.slice(0, 3).join(' | ')) }
const out = res.map(({ id, label, zh, icon, set }) => ({ id, label, zh, icon, words: [...set].sort(cmp) }))
writeFileSync('public/data/themes.json', JSON.stringify({ themes: out }))
for (const t of out) {
  const byLvl = {}
  for (const w of t.words) {
    const l = order.get(w)[0]
    byLvl[l] = (byLvl[l] ?? 0) + 1
  }
  console.log(`${t.label.padEnd(30)} ${String(t.words.length).padStart(4)}  ${JSON.stringify(byLvl)}  ${t.words.slice(0, 25).join(' ')}`)
}
