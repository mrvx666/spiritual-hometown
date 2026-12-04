// ============================================================
// 测测你的精神籍贯 · 147 道小红书网感高区分度特征题库（纯离线共享模块）
// ============================================================
// 题目字段说明（后续可直接增删改）：
// - id: 唯一题目 ID（若在 app.js 的 DIRECT_QUESTION_IDS 中，前 4 题会降权防剧透）
// - category: 'food' | 'dialect' | 'climate' | 'habit' | 'memory' | 'festival'
// - categoryLabel: 分类中文名（干饭灵魂 / 嘴替暗号 / 体感暴击 / 出厂设置 / 人间烟火 / 过节画风）
// - text: 题干文本
// - pairTargets?: 邻省区分目标省份数组（如 ['SC', 'CQ']），第 5 题起双目标后验均 >=0.16 时触发 1.28x 加权
// - options: 选项数组，每项包含：
//     - id: 选项唯一 ID
//     - label: 展示文案
//     - shortTag: 线索标签（用于答题标签条与结果页实锤线索词）
//     - strong?: 强关联省份代码数组（先验权重 10.5）
//     - medium?: 中关联省份代码数组（先验权重 3.5）
//     - roast?: 可选自定义吐槽气泡（不填时由引擎按语境自动生成）
// 注：引擎会自动为每道题末尾补齐「都不是，纯路人」兜底选项（id: opt_none_of_above），无需手写。
// 34 省代码：BJ TJ HE SX NM LN JL HL SH JS ZJ AH FJ JX SD HA HB HN GD GX HI CQ SC GZ YN XZ SN GS QH NX XJ HK MO TW

(function (global) {
  'use strict';

  var BANK = [
    // ============================================================
    // 1. 核心题 (37 道 · 小红书网感改写)
    // ============================================================
    {
      id: "q_doufunao", category: "food", categoryLabel: "干饭灵魂",
      text: "一碗豆腐脑端上来，加什么才算“没有白吃”？",
      options: [
        { id: "opt_salty", label: "咸的才叫正宗！卤汁虾皮榨菜必须安排", shortTag: "咸党护食", strong: ["BJ","TJ","HE","SX","NM","LN","JL","HL","SD","HA","SN","GS","NX","QH","XJ","SH","JS","AH"], medium: ["ZJ","HB"] },
        { id: "opt_sweet", label: "必须是甜的，撒白糖、淋姜汁或桂花", shortTag: "甜豆花本命", strong: ["GD","GX","HI","FJ","HK","MO","TW","ZJ"], medium: ["JX","HN","JS","SH"] },
        { id: "opt_spicy", label: "不加红油或蘸水，总觉得少了一半灵魂", shortTag: "红油蘸水党", strong: ["SC","CQ","GZ","YN"], medium: ["HN","HB","JX","SN"] },
        { id: "opt_neutral", label: "纯属路过，平时真没怎么吃过", shortTag: "豆花局外人", strong: ["XZ","QH","XJ"], medium: ["BJ","TJ","HE","SX","NM","LN","JL","HL","SH","JS","ZJ","AH","FJ","JX","SD","HA","HB","HN","GD","GX","HI","CQ","SC","GZ","YN","SN","GS","NX","HK","MO","TW"] }
      ]
    },
    {
      id: "q_spicy_level", category: "food", categoryLabel: "干饭灵魂",
      text: "你跟老板说“少放点辣”，老板冷笑一声端上来的是？",
      options: [
        { id: "opt_mala", label: "满盆红油配花椒，边吃边嘶哈，老板说这叫微微辣", shortTag: "微微辣骗局", strong: ["SC","CQ"], medium: ["GZ","YN","SN","HB"] },
        { id: "opt_ganla", label: "小米辣堆得比菜还多，辣到灵魂出窍还停不下筷", shortTag: "以辣服人", strong: ["HN","JX","GZ","YN","GX"], medium: ["HB","CQ","SC"] },
        { id: "opt_oil_spicy", label: "一勺油泼辣子泼上去，红得吓人，吃起来全是香", shortTag: "唬人油泼辣", strong: ["SN","GS","NX","XJ","QH","SX","HA"], medium: ["SD","HB","HE"] },
        { id: "opt_mild", label: "真就意思意思，主打一个家常咸鲜不折磨自己", shortTag: "温柔咸鲜派", strong: ["BJ","TJ","HE","LN","JL","HL","SD","AH","JS","NM","HB"], medium: ["SH","ZJ","HA"] },
        { id: "opt_no_spicy", label: "一碗清汤，放两颗彩椒都算对我生命的严重威胁", shortTag: "彩椒PTSD", strong: ["GD","FJ","ZJ","SH","HK","MO","TW","HI"], medium: ["JS","GX"] }
      ]
    },
    {
      id: "q_staple_food", category: "food", categoryLabel: "干饭灵魂",
      text: "哪样主食让你连炫三天，依然觉得“真香”？",
      options: [
        { id: "opt_rice", label: "大米饭，顿顿没米饭总觉得像没吃正餐", shortTag: "干饭米饭人", strong: ["GD","GX","HI","FJ","JX","HN","HB","ZJ","SH","JS","SC","CQ","GZ","YN","HK","MO","TW"], medium: ["AH","LN","JL","HL"] },
        { id: "opt_noodles", label: "各种面条，一天三顿换着花样吃不重样", shortTag: "碳水面条控", strong: ["SX","SN","GS","XJ","HA","QH","NX"], medium: ["BJ","TJ","HE","SD","CQ","HB"] },
        { id: "opt_mantou", label: "白胖馒头、大饼或饺子，嚼着就踏实", shortTag: "馒头饺子魂", strong: ["SD","HE","BJ","TJ","LN","JL","HL","NM","HA"], medium: ["SX","SN","AH","JS"] },
        { id: "opt_rice_noodle", label: "米粉、米线、河粉，一天不嗦浑身难受", shortTag: "重度嗦粉人", strong: ["GX","YN","HN","JX","GZ","GD","HI"], medium: ["SC","CQ","FJ","HB"] }
      ]
    },
    {
      id: "q_breakfast", category: "food", categoryLabel: "干饭灵魂",
      text: "周末早起下楼买早点，哪种香味最让你破防？",
      options: [
        { id: "opt_bf_canton", label: "早茶点心、拉肠粉，或者一碗热沙茶面", shortTag: "早茶肠粉派", strong: ["GD","HK","MO","FJ","HI"], medium: ["GX","TW"] },
        { id: "opt_bf_wuhan_hunan", label: "端着热干面、拌粉或牛肉粉边走边嗦", shortTag: "过早嗦粉魂", strong: ["HB","HN","JX","GZ"], medium: ["CQ","SC","GX","YN"] },
        { id: "opt_bf_north", label: "煎饼果子、胡辣汤，或豆腐脑配油条", shortTag: "胡辣汤煎饼", strong: ["TJ","BJ","HE","SD","HA","SX","NM","LN","JL","HL"], medium: ["SN","AH"] },
        { id: "opt_bf_jiangnan", label: "现煎生煎、小笼包，配碗葱油拌面", shortTag: "生煎小笼派", strong: ["SH","JS","ZJ","AH","TW"], medium: ["FJ"] },
        { id: "opt_bf_west", label: "肉夹馍、牛肉面，或者热辣小面 / 烤馕", shortTag: "馍面碳水魂", strong: ["SN","GS","QH","NX","XJ","XZ","CQ","SC","YN"], medium: ["GZ","NM"] }
      ]
    },
    {
      id: "q_zongzi", category: "food", categoryLabel: "干饭灵魂",
      text: "端午剥开一只热粽子，咬到哪种馅才觉得圆满了？",
      options: [
        { id: "opt_meat", label: "大块五花肉配流油蛋黄，咸香才够味", shortTag: "蛋黄肉粽党", strong: ["SH","JS","ZJ","AH","GD","FJ","GX","HI","HK","MO","TW","SC","CQ","JX","HN","HB"], medium: ["YN","GZ"] },
        { id: "opt_sweet_date", label: "蜜枣豆沙，或者白米粽蘸一大勺白糖", shortTag: "白糖甜粽派", strong: ["BJ","TJ","HE","SX","NM","LN","JL","HL","SD","HA","SN","GS","QH","NX","XJ"], medium: ["AH","JS","HB"] },
        { id: "opt_alkali", label: "金黄软糯的碱水粽或灰水粽，越嚼越香", shortTag: "碱水粽本命", strong: ["GD","GX","FJ","JX","TW","HK","MO","GZ","YN"], medium: ["ZJ","HN","SC"] }
      ]
    },
    {
      id: "q_hotpot_dip", category: "food", categoryLabel: "干饭灵魂",
      text: "去调料台打蘸料，你坚信哪种配方才是“正统”？",
      options: [
        { id: "opt_sesame", label: "麻酱直接打半碗！没有腐乳韭菜花我能原地退场", shortTag: "麻酱捍卫者", strong: ["BJ","TJ","HE","NM","LN","JL","HL","SD","HA","SX"], medium: ["SN","GS","NX","XJ"] },
        { id: "opt_oil_garlic", label: "香油倒满配半碗蒜泥，花里胡哨的都是异端", shortTag: "油碟原教旨", strong: ["SC","CQ"], medium: ["GZ","YN","HB","HN","SN","SH","JS","ZJ"] },
        { id: "opt_shacha_soy", label: "沙茶酱或酱油小米辣，别抢了我肉的原味", shortTag: "原味守护神", strong: ["GD","FJ","TW","HK","MO","HI","GX"], medium: ["ZJ","SH","JX"] },
        { id: "opt_dry_zheergen", label: "干碟辣椒面才是归宿，最好再加糊辣椒折耳根", shortTag: "干碟战神", strong: ["GZ","YN","SC","CQ"], medium: ["HN","GX","JX"] }
      ]
    },
    {
      id: "q_zheergen", category: "food", categoryLabel: "干饭灵魂",
      text: "朋友神秘兮兮端来一盘折耳根，你这会儿的心理活动？",
      options: [
        { id: "opt_love_z", label: "别客气这盘我包圆！没折耳根的蘸水算啥蘸水", shortTag: "折耳根教徒", strong: ["GZ","YN","SC","CQ"], medium: ["GX","HN","HB"] },
        { id: "opt_soup_z", label: "它不是用来煲汤去火的草药吗？怎么直接生啃啊", shortTag: "生啃真不行", strong: ["GD","GX","FJ","JX","HN","HB","HI"], medium: ["ZJ","TW"] },
        { id: "opt_hate_z", label: "没吃过也不敢试，光听这股鱼腥味就先告辞了", shortTag: "听味先告辞", strong: ["BJ","TJ","HE","SX","NM","LN","JL","HL","SD","HA","SH","JS","ZJ","AH","SN","GS","QH","NX","XJ","XZ","HK","MO","TW"], medium: ["HB"] }
      ]
    },
    {
      id: "q_sugar_veggie", category: "food", categoryLabel: "干饭灵魂",
      text: "亲眼看见有人炒青菜往锅里舀了一勺白糖，你当场？",
      options: [
        { id: "opt_yes_sugar", label: "内心毫无波澜，没这点糖提鲜这盘菜都白炒了", shortTag: "无糖不欢派", strong: ["SH","JS","ZJ","TW"], medium: ["AH","FJ","GD","HK","MO"] },
        { id: "opt_no_sugar", label: "CPU直接烧干，炒青菜不放盐蒜辣椒放糖干嘛？", shortTag: "青菜拒放糖", strong: ["BJ","TJ","HE","SX","NM","LN","JL","HL","SD","HA","HB","HN","JX","SC","CQ","GZ","YN","SN","GS","QH","NX","XJ","XZ","GX","HI"], medium: ["GD","FJ","AH"] }
      ]
    },
    {
      id: "q_vinegar", category: "food", categoryLabel: "干饭灵魂",
      text: "面馆老板把醋瓶放你手边，三分钟后瓶子变成？",
      options: [
        { id: "opt_must_vinegar", label: "直接下去小半瓶，不把汤调成黑的根本下不去嘴", shortTag: "醋缸本缸", strong: ["SX","SN","GS","NX"], medium: ["HE","HA","TJ","BJ","SD","JS"] },
        { id: "opt_normal_vinegar", label: "礼貌倒个小碟蘸蘸，主打一个情绪价值到位", shortTag: "礼貌蘸点醋", strong: ["JS","SH","ZJ","AH","BJ","TJ","HE","SD","HA","LN","JL","HL","NM","HB","SC","CQ","XJ","QH"], medium: ["HN","JX","YN","GZ"] },
        { id: "opt_rare_vinegar", label: "纹丝不动，甚至想问老板“酱油和辣椒在哪”", shortTag: "醋瓶纯摆设", strong: ["GD","GX","HI","FJ","HK","MO","TW"], medium: ["HN","JX","GZ","YN"] }
      ]
    },
    {
      id: "q_raw_garlic", category: "food", categoryLabel: "干饭灵魂",
      text: "吃面条或饺子时，你会顺手剥几瓣生大蒜吗？",
      options: [
        { id: "opt_yes_garlic", label: "吃面不吃蒜，香味少一半！必须直接生咬", shortTag: "生蒜原教旨", strong: ["SD","HA","HE","SX","SN","BJ","TJ","LN","JL","HL","NM","GS","NX","XJ","QH"], medium: ["AH","JS"] },
        { id: "opt_no_garlic", label: "蒜泥熟蒜都能吃，直接生咬真下不去嘴", shortTag: "拒绝咬生蒜", strong: ["SH","JS","ZJ","FJ","JX","HB","HN","GD","GX","HI","SC","CQ","GZ","YN","HK","MO","TW","XZ"], medium: ["AH"] }
      ]
    },
    {
      id: "q_meat_pref", category: "food", categoryLabel: "干饭灵魂",
      text: "回家吃饭，哪种硬菜几乎天天在餐桌上霸屏？",
      options: [
        { id: "opt_beef_lamb", label: "牛羊肉管够，手把肉、炖羊肉或烤串安排上", shortTag: "牛羊大户", strong: ["NM","XJ","XZ","QH","NX","GS"], medium: ["SN","SX","BJ","TJ","YN"] },
        { id: "opt_seafood", label: "各种鱼虾蟹贝，白灼清蒸吃的就是一个鲜", shortTag: "海鲜自由人", strong: ["FJ","ZJ","GD","HI","SD","LN","SH","HK","MO","TW"], medium: ["JS","GX","TJ"] },
        { id: "opt_pork_poultry", label: "猪肉和鸡鸭鹅轮班，小炒腊味炖菜换着来", shortTag: "猪禽家常派", strong: ["SC","CQ","HN","HB","JX","GZ","YN","AH","HA","HE","SX","SN","JL","HL","JS","GX"], medium: ["GD","BJ","SD","ZJ"] }
      ]
    },
    {
      id: "q_mooncake", category: "food", categoryLabel: "干饭灵魂",
      text: "中秋拆月饼礼盒，切到哪种口味会瞬间露出姨母笑？",
      options: [
        { id: "opt_mc_canton", label: "莲蓉双黄、奶黄流心，或者冰冰凉的冰皮", shortTag: "流心双黄控", strong: ["GD","HK","MO","GX","HI","FJ","TW"], medium: ["SH","ZJ","JS","HN","JX"] },
        { id: "opt_mc_su", label: "刚烤出炉的酥皮鲜肉榨菜，掉一桌渣都香", shortTag: "鲜肉酥皮党", strong: ["SH","JS","ZJ","AH"], medium: ["FJ","JX"] },
        { id: "opt_mc_yun", label: "咸香扎实的火腿月饼，咬一口满嘴油润", shortTag: "火腿月饼魂", strong: ["YN","GZ"], medium: ["SC","CQ","GX"] },
        { id: "opt_mc_north", label: "五仁、枣泥或带青红丝的老式大月饼，童年回忆", shortTag: "老式大月饼", strong: ["BJ","TJ","HE","SX","NM","LN","JL","HL","SD","HA","SN","GS","QH","NX","XJ"], medium: ["AH","HB"] }
      ]
    },
    {
      id: "q_bbq_style", category: "food", categoryLabel: "干饭灵魂",
      text: "半夜被朋友喊去撸串，哪桌点单最像你们那的夜宵？",
      options: [
        { id: "opt_bbq_db", label: "大油边、铁签小串，再来份烤鸡架或烤冷面", shortTag: "油边鸡架局", strong: ["LN","JL","HL","NM"], medium: ["BJ","TJ","HE"] },
        { id: "opt_bbq_zb", label: "小饼卷葱蘸料撸串，烤腰子必须配大蒜", shortTag: "小饼卷串派", strong: ["SD","HA","HE","BJ","TJ","JS","AH"], medium: ["SX","SN"] },
        { id: "opt_bbq_nw", label: "红柳大串滋滋冒油，狠狠刷上辣子面和孜然", shortTag: "红柳大串魂", strong: ["XJ","GS","NX","QH","SN","NM","SX"], medium: ["XZ"] },
        { id: "opt_bbq_sw", label: "把把烧、烤脑花，再来几串焦香烤苕皮豆干", shortTag: "脑花苕皮局", strong: ["SC","CQ","GZ","YN","HN","HB"], medium: ["JX","GX"] },
        { id: "opt_bbq_south", label: "炭烤生蚝、蜜汁烤翅，还得配碗冰糖水解腻", shortTag: "生蚝糖水局", strong: ["GD","GX","HI","FJ","HK","MO","TW","ZJ","SH"], medium: ["JS","JX"] }
      ]
    },
    {
      id: "q_potato_name", category: "dialect", categoryLabel: "嘴替暗号",
      text: "去菜市场买马铃薯，你脱口而出的是哪个词？",
      options: [
        { id: "opt_tudou", label: "就叫“土豆”，别的叫法听着像外语", shortTag: "土豆标准音", strong: ["BJ","TJ","HE","LN","JL","HL","SD","HA","SH","JS","ZJ","AH","HB","HN","JX","XJ"], medium: ["GD","GX","FJ"] },
        { id: "opt_yangyu", label: "叫“洋芋”，炸洋芋洋芋粑粑刻进DNA", shortTag: "洋芋星人", strong: ["SC","CQ","YN","GZ","SN","GS","QH","NX"], medium: ["HB","XZ","HN"] },
        { id: "opt_shanyao", label: "老家常叫“山药蛋”或者“地蛋”", shortTag: "山药蛋暗号", strong: ["SX","NM","SD","HE"], medium: ["LN","JL","HL","HA"] },
        { id: "opt_shuzai", label: "习惯叫“薯仔”或者直接说“马铃薯”", shortTag: "薯仔马铃薯", strong: ["GD","HK","MO","TW","FJ","HI"], medium: ["GX"] }
      ]
    },
    {
      id: "q_grandma_name", category: "dialect", categoryLabel: "嘴替暗号",
      text: "过年回妈妈娘家，你管妈妈的妈妈叫什么？",
      options: [
        { id: "opt_laolao", label: "叫“姥姥”或者“姥娘”，听着就亲切", shortTag: "姥姥派", strong: ["BJ","TJ","HE","LN","JL","HL","SD","HA","NM"], medium: ["SX","SN","AH","JS"] },
        { id: "opt_waipo", label: "叫“外婆”或者“阿婆”，从小喊到大", shortTag: "外婆阿婆派", strong: ["SH","JS","ZJ","AH","FJ","JX","HB","HN","GD","GX","HI","SC","CQ","GZ","YN","HK","MO","TW"], medium: ["SN","GS"] },
        { id: "opt_popo_other", label: "叫“婆婆 / 嘎婆 / 阿嬷”或“外奶奶”", shortTag: "专属亲昵称", strong: ["SC","CQ","TW","FJ","SX","SN","GS","NX","QH","XZ","XJ"], medium: ["GD","YN","GZ"] }
      ]
    },
    {
      id: "q_corn_name", category: "dialect", categoryLabel: "嘴替暗号",
      text: "街边买根热乎乎的煮玉米，老家口语一般喊它啥？",
      options: [
        { id: "opt_baomi", label: "喊“苞米”，煮苞米啃着最香", shortTag: "苞米暗号", strong: ["LN","JL","HL","NM"], medium: ["HE","SD"] },
        { id: "opt_bangzi", label: "喊“棒子”或者“玉米棒子”", shortTag: "棒子星人", strong: ["BJ","TJ","HE","SD","HA"], medium: ["SX","SN","AH"] },
        { id: "opt_baogu", label: "喊“包谷”，老包谷嫩包谷分得清清楚楚", shortTag: "包谷暗号", strong: ["SC","CQ","GZ","YN","HB","HN","SN","GS","GX"], medium: ["JX","AH"] },
        { id: "opt_yumi", label: "就叫“玉米”，或者叫“粟米 / 番麦”", shortTag: "玉米粟米派", strong: ["GD","HK","MO","FJ","TW","HI","SH","JS","ZJ","JX","XJ","QH","NX","XZ","SX"], medium: ["AH","HN"] }
      ]
    },
    {
      id: "q_chat_word", category: "dialect", categoryLabel: "嘴替暗号",
      text: "饭后搬个小板凳跟邻居瞎聊，你们那管这叫？",
      options: [
        { id: "opt_laoke", label: "“唠嗑”或“唠家常”，越唠越热乎", shortTag: "唠嗑达人", strong: ["LN","JL","HL","NM","HE"], medium: ["BJ","TJ","SD"] },
        { id: "opt_kan", label: "“侃大山”、“拉呱”或者“聊闲天”", shortTag: "侃大山拉呱", strong: ["BJ","TJ","SD","HA","HE","SX","SN","GS","NX","QH","XJ"], medium: ["AH","JS"] },
        { id: "opt_longmen", label: "“摆龙门阵”、“吹壳子”或者“策”", shortTag: "摆龙门阵", strong: ["SC","CQ","GZ","YN","HN","HB"], medium: ["SN","GX"] },
        { id: "opt_gashanhu", label: "“嘎讪胡”、“讲空话”或者“谈天”", shortTag: "嘎讪胡本胡", strong: ["SH","JS","ZJ","AH"], medium: ["JX","FJ"] },
        { id: "opt_chuishui", label: "“倾计”、“吹水”、“讲古”或泡茶聊天", shortTag: "倾计吹水党", strong: ["GD","HK","MO","GX","HI","FJ","TW"], medium: ["JX"] }
      ]
    },
    {
      id: "q_longjohns", category: "dialect", categoryLabel: "嘴替暗号",
      text: "降温时妈妈催你套在裤子里的那条贴身长裤，你管它叫？",
      options: [
        { id: "opt_qiuku", label: "“秋裤”或“衬裤”，降温保命神器", shortTag: "秋裤保命党", strong: ["BJ","TJ","HE","SX","NM","LN","JL","HL","SD","HA","SN","GS","QH","NX","XJ","HB","HN","SC","CQ","GZ","YN","GD","GX","FJ"], medium: ["AH","JX"] },
        { id: "opt_mianmaoku", label: "叫“棉毛裤”，外地朋友听完总要愣三秒", shortTag: "棉毛裤暗号", strong: ["SH","JS","ZJ","AH"], medium: ["JX","FJ"] },
        { id: "opt_no_need", label: "叫“卫生裤”，或者压根冷不到需要穿它", shortTag: "不穿秋裤星", strong: ["GD","HI","HK","MO","TW","GX","FJ"], medium: ["YN"] }
      ]
    },
    {
      id: "q_slang_word", category: "dialect", categoryLabel: "嘴替暗号",
      text: "在老家街头走一圈，耳朵里飘进最多的是哪组口头禅？",
      options: [
        { id: "opt_slang_db", label: "“干哈呀”、“整点”、“杠杠的”", shortTag: "整点杠杠的", strong: ["LN","JL","HL","NM"], medium: ["HE","TJ"] },
        { id: "opt_slang_sw", label: "“要得”、“巴适”、“搞啥子”", shortTag: "巴适要得", strong: ["SC","CQ","GZ","YN"], medium: ["HB","HN","SN"] },
        { id: "opt_slang_yue", label: "“唔该”、“靓仔”、“顶唔顺”", shortTag: "唔该靓仔", strong: ["GD","HK","MO","GX"], medium: ["HI"] },
        { id: "opt_slang_wu", label: "“侬好”、“灵光”、“晓得伐”", shortTag: "灵光晓得伐", strong: ["SH","ZJ","JS"], medium: ["AH"] },
        { id: "opt_slang_zhongyuan", label: "“中”、“俺们”、“咋弄 / 聊咋咧”", shortTag: "中啊咋弄", strong: ["HA","SD","SN","SX","HE","GS","AH","BJ","TJ"], medium: ["NX","QH","XJ"] },
        { id: "opt_slang_other", label: "都不是，我们那的口头禅另有其词", shortTag: "神秘方言区", strong: ["FJ","TW","HN","JX","HI","XZ","XJ","HB"], medium: ["GX","GD","QH","NX"] }
      ]
    },
    {
      id: "q_pronunciation", category: "dialect", categoryLabel: "嘴替暗号",
      text: "老家的人说普通话，最容易在哪组发音上“露馅”？",
      options: [
        { id: "opt_nl_hf", label: "n/l 不分或者 h/f 串台，“牛奶”变“流赖”", shortTag: "n/l不分党", strong: ["HN","HB","SC","CQ","GZ","YN","JX","AH","JS","FJ","GX"], medium: ["GD","ZJ"] },
        { id: "opt_flat_tongue", label: "平翘舌全凭缘分，z/zh 听起来差不多", shortTag: "平翘随缘派", strong: ["GD","FJ","TW","HK","MO","SH","ZJ","JS","HI","GX","YN","SC","CQ"], medium: ["HN","JX","HB"] },
        { id: "opt_erhua", label: "儿化音自带BGM，但平翘舌分得倍儿清", shortTag: "儿化音选手", strong: ["BJ","TJ","HE","LN","JL","HL","SD","HA","NM","SX","SN"], medium: ["GS","NX","XJ"] },
        { id: "opt_tone_distinct", label: "入声加七八个声调，一说方言外地人直接宕机", shortTag: "加密方言区", strong: ["GD","FJ","ZJ","SH","HK","MO","TW","HI","JX","GX"], medium: ["JS","HN","SX"] }
      ]
    },
    {
      id: "q_bike_name", category: "dialect", categoryLabel: "嘴替暗号",
      text: "街头停着一排两轮骑行车，你平时最顺口叫它？",
      options: [
        { id: "opt_zixingche", label: "就叫“自行车”，标准得不能再标准", shortTag: "叫自行车", strong: ["BJ","TJ","HE","SX","NM","LN","JL","HL","SD","HA","SN","GS","QH","NX","XJ","HB","HN","SC","CQ","GZ","YN","AH","JS"], medium: ["SH","ZJ"] },
        { id: "opt_danche", label: "顺口就叫“单车”，说自行车反而别扭", shortTag: "单车暗号", strong: ["GD","GX","HI","HK","MO"], medium: ["FJ","HN","JX","SC"] },
        { id: "opt_jiaotache", label: "叫“脚踏车”，有时也听人喊“铁马”", shortTag: "脚踏车铁马", strong: ["SH","ZJ","JS","FJ","TW"], medium: ["AH","JX"] },
        { id: "opt_yangche", label: "老家常管它叫“洋车”或者直接叫“车子”", shortTag: "叫洋车", strong: ["HA","SD","HE","SX","SN"], medium: ["AH","JS"] }
      ]
    },
    {
      id: "q_tomato_name", category: "dialect", categoryLabel: "嘴替暗号",
      text: "那道国民级红色炒鸡蛋，你平时习惯叫它什么炒蛋？",
      options: [
        { id: "opt_xihongshi", label: "“西红柿”炒鸡蛋，一听就饿了", shortTag: "西红柿派", strong: ["BJ","TJ","HE","SX","NM","LN","JL","HL","SD","HA","SN","GS","QH","NX","XJ","AH","HB","HN","JX"], medium: ["JS","SC"] },
        { id: "opt_fanqie", label: "“番茄”炒蛋，喊西红柿总觉得太长", shortTag: "番茄派", strong: ["GD","GX","HI","FJ","SH","ZJ","JS","SC","CQ","GZ","YN","HK","MO","TW"], medium: ["HB","HN","JX"] },
        { id: "opt_yangshizi", label: "老家口语常叫“洋柿子”或“毛秀才”", shortTag: "洋柿子暗号", strong: ["LN","JL","HL","NM","HE","SD","YN","GZ"], medium: ["HA","SX"] }
      ]
    },
    {
      id: "q_winter_heat", category: "climate", categoryLabel: "体感暴击",
      text: "数九寒天窝在家里刷手机，你的真实穿搭和状态是？",
      options: [
        { id: "opt_central", label: "暖气烧到二十五度，穿短袖吃雪糕还嫌干", shortTag: "暖气短袖党", strong: ["BJ","TJ","HE","SX","NM","LN","JL","HL","SD","SN","GS","QH","NX","XJ"], medium: ["HA","XZ"] },
        { id: "opt_damp_cold", label: "屋里比屋外还冷！裹着棉睡衣全靠一身正气硬扛", shortTag: "正气硬扛党", strong: ["SH","JS","ZJ","AH","JX","HB","HN","SC","CQ","GZ"], medium: ["HA","FJ"] },
        { id: "opt_warm_winter", label: "羽绒服在衣柜吃灰，冬天穿件卫衣外套就够了", shortTag: "暖冬吃灰党", strong: ["GD","GX","HI","YN","HK","MO","TW","FJ"], medium: ["GZ"] }
      ]
    },
    {
      id: "q_cockroach", category: "climate", categoryLabel: "体感暴击",
      text: "家里突然钻出一只蟑螂，它在你们那的战斗力属于？",
      options: [
        { id: "opt_flying_boss", label: "巴掌大还会振翅起飞，一出现我连房子都想送它", shortTag: "会飞巨无霸", strong: ["GD","GX","HI","FJ","HK","MO","TW"], medium: ["ZJ","JX","HN"] },
        { id: "opt_small_bug", label: "米粒大一小只，或者压根很少见到这玩意", shortTag: "迷你小透明", strong: ["BJ","TJ","HE","SX","NM","LN","JL","HL","SD","HA","SN","GS","QH","NX","XJ","XZ"], medium: ["JS","AH","SH","SC"] },
        { id: "opt_medium_bug", label: "中等体型的常规款，拖鞋一拍基本能解决", shortTag: "拖鞋可解决", strong: ["SH","JS","ZJ","AH","HB","HN","JX","SC","CQ","GZ","YN"], medium: ["HA","SD"] }
      ]
    },
    {
      id: "q_weather_pain", category: "climate", categoryLabel: "体感暴击",
      text: "一年四季里，哪种天气一到就让你想连夜搬家？",
      options: [
        { id: "opt_huinantian", label: "回南天或梅雨季，墙壁流泪、内裤一周晾不干", shortTag: "湿气PTSD", strong: ["GD","GX","HI","FJ","HK","MO","TW","ZJ","SH","JS","JX","HN"], medium: ["AH","HB"] },
        { id: "opt_dry_sand", label: "狂风干燥加沙尘，摸个门把手都能被静电劈到", shortTag: "静电大风党", strong: ["BJ","TJ","HE","SX","NM","SN","GS","NX","QH","XJ","HA","SD"], medium: ["LN","XZ"] },
        { id: "opt_heavy_snow", label: "暴雪配零下二三十度，出门睫毛都能挂白霜", shortTag: "极寒暴雪区", strong: ["HL","JL","LN","NM","XJ","QH","XZ"], medium: ["HE","GS"] },
        { id: "opt_cloud_uv", label: "要么连阴半个月不见太阳，要么紫外线秒晒黑", shortTag: "阴天或强晒", strong: ["SC","CQ","GZ","YN","XZ"], medium: ["QH","HB"] }
      ]
    },
    {
      id: "q_typhoon", category: "climate", categoryLabel: "体感暴击",
      text: "听见天气预报说“台风要来了”，你们那的常规操作？",
      options: [
        { id: "opt_often_typhoon", label: "年年见老熟人！玻璃贴米字胶带，坐等停课停工", shortTag: "米字胶带党", strong: ["GD","FJ","HI","ZJ","TW","HK","MO","GX"], medium: ["SH","JS"] },
        { id: "opt_rare_typhoon", label: "大多蹭点外围暴雨大风，很少真放台风假", shortTag: "蹭台风雨派", strong: ["SH","JS","AH","JX","SD","LN","HN"], medium: ["HB","ZJ"] },
        { id: "opt_never_typhoon", label: "纯内陆居民，只在热搜和朋友圈见过台风", shortTag: "热搜看台风", strong: ["BJ","TJ","HE","SX","NM","JL","HL","HA","HB","SC","CQ","GZ","YN","XZ","SN","GS","QH","NX","XJ"], medium: ["HN","AH"] }
      ]
    },
    {
      id: "q_sunset_time", category: "climate", categoryLabel: "体感暴击",
      text: "关于老家天黑的时间，哪条最像你的真实体感？",
      options: [
        { id: "opt_late_sunset", label: "夏天晚上九十点天还亮着，吃完晚饭像下午", shortTag: "十点才天黑", strong: ["XJ","XZ","QH","GS"], medium: ["YN","SC","NX"] },
        { id: "opt_early_sunset", label: "冬天下午四点多就黑透了，下班像在熬夜", shortTag: "四点就天黑", strong: ["HL","JL","LN","NM"], medium: ["BJ","TJ","HE","SD"] },
        { id: "opt_normal_sunset", label: "规规矩矩，夏天七点多黑、冬天五六点黑", shortTag: "标准日落区", strong: ["BJ","TJ","HE","SX","SH","JS","ZJ","AH","FJ","JX","SD","HA","HB","HN","GD","GX","HI","CQ","SC","GZ","YN","SN","HK","MO","TW"], medium: ["NX","GS"] }
      ]
    },
    {
      id: "q_soup_habit", category: "habit", categoryLabel: "出厂设置",
      text: "在家里吃顿正经晚饭，这碗“汤”一般怎么出场？",
      options: [
        { id: "opt_canton_soup", label: "饭前必须先干一碗慢炖老火靓汤，这是仪式感", shortTag: "饭前靓汤派", strong: ["GD","HK","MO","GX","HI"], medium: ["FJ"] },
        { id: "opt_stew_soup", label: "炖汤或蛋花汤摆桌上，边扒米饭边喝几口", shortTag: "配饭喝汤派", strong: ["FJ","JX","ZJ","SH","JS","HB","HN","SC","CQ","AH","TW"], medium: ["GZ","YN"] },
        { id: "opt_noodle_soup", label: "原汤化原食！面汤、疙瘩汤或羊汤胡辣汤最舒坦", shortTag: "原汤面汤党", strong: ["BJ","TJ","HE","SX","NM","LN","JL","HL","SD","HA","SN","GS","QH","NX","XJ"], medium: ["XZ"] }
      ]
    },
    {
      id: "q_bathhouse", category: "habit", categoryLabel: "出厂设置",
      text: "冬天去大澡堂坦诚相见、让师傅给搓个背，你能接受吗？",
      options: [
        { id: "opt_love_bath", label: "太快乐了！不泡透搓出一层泥总觉得白洗了", shortTag: "搓澡真香党", strong: ["LN","JL","HL","NM","TJ","BJ","HE","SD"], medium: ["SX","HA","JS"] },
        { id: "opt_heard_it", label: "不算天天去，但大冬天偶尔泡一次挺解压的", shortTag: "偶尔泡澡派", strong: ["HA","JS","AH","SN","SX","GS","NX","QH","XJ"], medium: ["BJ","SD","HB","SH"] },
        { id: "opt_shocked", label: "社恐当场去世！洗澡必须独立单间反锁门", shortTag: "单间反锁党", strong: ["GD","GX","HI","FJ","ZJ","SH","JX","HN","HB","SC","CQ","GZ","YN","HK","MO","TW"], medium: ["XZ"] }
      ]
    },
    {
      id: "q_market_buy", category: "habit", categoryLabel: "出厂设置",
      text: "去菜市场买菜，老板最习惯你哪种“进货”方式？",
      options: [
        { id: "opt_buy_piece", label: "一根葱两块钱肉也能买，老板还顺手帮剥好切丝", shortTag: "按根精细买", strong: ["GD","SH","JS","ZJ","FJ","GX","HI","HK","MO","TW","SC","CQ","HB","HN","JX"], medium: ["AH","YN","GZ"] },
        { id: "opt_buy_bulk", label: "按捆按袋直接囤，买个水果恨不得论箱往家拎", shortTag: "论捆囤货王", strong: ["LN","JL","HL","BJ","TJ","HE","NM","SD","SX","HA","SN","GS","XJ","NX","QH"], medium: ["XZ"] }
      ]
    },
    {
      id: "q_wash_dishes", category: "habit", categoryLabel: "出厂设置",
      text: "下馆子刚落座，服务员端来一壶热茶，你的肌肉记忆是？",
      options: [
        { id: "opt_yes_scald", label: "条件反射先烫碗筷！不把餐具过遍水不敢动筷", shortTag: "烫碗肌肉记忆", strong: ["GD","HK","MO","GX","HI","FJ"], medium: ["TW","JX","HN"] },
        { id: "opt_no_scald", label: "拆开塑封膜直接开干，热茶当然是拿来喝的啊", shortTag: "拆膜直接干", strong: ["BJ","TJ","HE","SX","NM","LN","JL","HL","SD","HA","SH","JS","ZJ","AH","HB","SC","CQ","GZ","YN","SN","GS","QH","NX","XJ","XZ"], medium: ["HN","JX"] }
      ]
    },
    {
      id: "q_direction", category: "memory", categoryLabel: "人间烟火",
      text: "路上有陌生人向你问路，你嘴里蹦出来的坐标系是？",
      options: [
        { id: "opt_nesw", label: "“往北走两百米拐东”，脑子里自带指南针", shortTag: "人形指南针", strong: ["BJ","TJ","SD","HA","HE","LN","JL","HL","SN","SX","NM","GS","NX","XJ"], medium: ["JS","AH"] },
        { id: "opt_lr", label: "“直走左转再右转”，一说东南西北我先迷路", shortTag: "左右派路痴", strong: ["SH","ZJ","JS","GD","GX","HI","FJ","JX","HB","HN","SC","CQ","GZ","YN","HK","MO","TW"], medium: ["AH","QH","XZ"] }
      ]
    },
    {
      id: "q_spring_festival", category: "festival", categoryLabel: "过节画风",
      text: "除夕夜守着春晚，餐桌上缺了哪道压轴菜都不像过年？",
      options: [
        { id: "opt_dumpling", label: "一家人围着包饺子，零点钟声一响必须吃上", shortTag: "除夕饺子派", strong: ["BJ","TJ","HE","SX","NM","LN","JL","HL","SD","HA","SN","GS","QH","NX","XJ"], medium: ["AH","JS"] },
        { id: "opt_niangao_tangyuan", label: "年糕、八宝饭或汤圆，讨个甜甜糯糯的好彩头", shortTag: "年糕八宝饭", strong: ["SH","JS","ZJ","AH","HB","JX"], medium: ["FJ","HN","TW"] },
        { id: "opt_chicken_fish", label: "无鸡不成宴！白切鸡、盆菜或大菜鲜味压场", shortTag: "无鸡不成宴", strong: ["GD","GX","HI","FJ","HK","MO","TW"], medium: ["ZJ"] },
        { id: "opt_hotpot_sausage", label: "自家熏的香肠腊肉、扣肉，再架口热火锅", shortTag: "腊肉火锅年", strong: ["SC","CQ","GZ","YN","HN","HB"], medium: ["JX","GX","XZ"] }
      ]
    },
    {
      id: "q_red_packet", category: "festival", categoryLabel: "过节画风",
      text: "过年走普通亲戚，给小孩封个红包一般是什么行情？",
      options: [
        { id: "opt_small_rp", label: "5块到50块图个好彩头，给得轻松收得开心", shortTag: "小额利是爽", strong: ["GD","HK","MO","GX","HI"], medium: ["FJ","TW"] },
        { id: "opt_mid_rp", label: "100到200块最稳妥，大家心照不宣的默契价", shortTag: "百元默契价", strong: ["SC","CQ","GZ","YN","HB","HN","HA","SD","HE","SX","SN","GS","QH","NX","XJ","LN","JL","HL","NM","AH","JX"], medium: ["BJ","TJ"] },
        { id: "opt_big_rp", label: "动不动500起步甚至上千，过完年钱包直接瘦身", shortTag: "大额钱包痛", strong: ["FJ","ZJ","JS","SH","BJ","TJ","TW"], medium: ["SD","JX","AH"] }
      ]
    },
    {
      id: "q_drink_tea", category: "memory", categoryLabel: "人间烟火",
      text: "家里来客人了，往茶几上一摆的“待客水”通常是？",
      options: [
        { id: "opt_gongfu_tea", label: "摆开茶盘泡功夫茶，或者随手来杯下火凉茶", shortTag: "功夫茶凉茶", strong: ["FJ","GD","TW","HK","MO","GX","HI"], medium: ["ZJ"] },
        { id: "opt_green_tea", label: "清香绿茶、茉莉花茶，或者盖碗茶慢悠悠喝", shortTag: "绿茶盖碗派", strong: ["ZJ","AH","JS","SC","CQ","BJ","TJ","HB","HN","JX","SH"], medium: ["SD","HA"] },
        { id: "opt_milk_tea", label: "咸奶茶、酥油茶、三炮台，或者醇厚普洱茶", shortTag: "奶茶酥油茶", strong: ["NM","XZ","XJ","QH","NX","GS","YN"], medium: ["SN","GZ"] },
        { id: "opt_plain_water", label: "白开水最实在，到了饭点直接上啤酒才叫客气", shortTag: "白水啤酒派", strong: ["LN","JL","HL","SD","HE","HA","SX","SN"], medium: ["BJ","TJ"] }
      ]
    },
    {
      id: "q_terrain", category: "memory", categoryLabel: "人间烟火",
      text: "坐车回老家快到站时，车窗外映入眼帘的通常是？",
      options: [
        { id: "opt_plain", label: "一马平川望不到头，视野开阔到治愈", shortTag: "辽阔大平原", strong: ["HA","HE","SD","BJ","TJ","JS","SH","AH","HL","JL","LN"], medium: ["HB"] },
        { id: "opt_mountain", label: "满眼青山连绵，进城出城坡多弯也多", shortTag: "出门见山派", strong: ["CQ","GZ","YN","SC","FJ","JX","HN","GX","ZJ","SX","SN","GS","TW"], medium: ["GD","HB","AH"] },
        { id: "opt_coast", label: "咸湿海风先到了，想去看海随时能出发", shortTag: "海风自由区", strong: ["HI","FJ","GD","ZJ","SD","LN","HK","MO","TW","SH"], medium: ["JS","GX","TJ"] },
        { id: "opt_plateau", label: "辽阔高原、草原或戈壁雪山，天蓝得像加了滤镜", shortTag: "高原草原风", strong: ["XZ","QH","XJ","NM","GS","NX","YN"], medium: ["SC","SN"] }
      ]
    },
    {
      id: "q_mahjong", category: "memory", categoryLabel: "人间烟火",
      text: "过年亲戚聚会一上牌桌，战况最激烈的一般是哪种局？",
      options: [
        { id: "opt_mj_blood", label: "血战到底、捉鸡麻将，或者跑得快打到天亮", shortTag: "血战麻将局", strong: ["SC","CQ","GZ","YN","HN","HB"], medium: ["SN","GX"] },
        { id: "opt_guandan", label: "掼蛋、斗地主或升级，扑克牌甩得啪啪响", shortTag: "掼蛋扑克王", strong: ["JS","AH","SH","ZJ","BJ","TJ","SD","HE","HA"], medium: ["JX","LN"] },
        { id: "opt_gd_mj", label: "推倒胡、鸡平胡，或者凑一桌十三水", shortTag: "推倒胡十三水", strong: ["GD","HK","MO","FJ","TW","GX","HI"], medium: ["ZJ"] },
        { id: "opt_north_mj", label: "保皇、够级、刨幺，或者经典推倒和麻将", shortTag: "保皇够级局", strong: ["LN","JL","HL","SD","NM","HE","SX","SN","GS","XJ"], medium: ["BJ","TJ","HA"] }
      ]
    },

    // ============================================================
    // 2. 扩展题 (64 道 · 小红书网感改写)
    // ============================================================
    {
      id: "q_cooking_oil", category: "food", categoryLabel: "干饭灵魂",
      text: "晚饭点一进厨房，闻到哪种油下锅，DNA 瞬间动了？",
      options: [
        { id: "opt_rapeseed", label: "金黄菜籽油一烧热，半栋楼都能闻见那股焦香", shortTag: "菜籽油星人", strong: ["SC","CQ","GZ","YN","HB","HN","JX","AH","SN","GS","QH","XZ"], medium: ["JS","ZJ","GX"] },
        { id: "opt_peanut", label: "浓香花生油！不放点花生油总觉得炒菜差点意思", shortTag: "花生油死忠", strong: ["GD","GX","HI","SD","HA","HE","FJ","HK","MO","TW"], medium: ["JX","HN","BJ","TJ"] },
        { id: "opt_soy_corn", label: "大豆油、玉米油或葵花籽油，清爽百搭不抢味", shortTag: "清爽植物油", strong: ["HL","JL","LN","NM","BJ","TJ","SH","JS","ZJ","XJ","NX"], medium: ["HE","SD","SX","HA"] },
        { id: "opt_flax_lard", label: "胡麻油、猪油或山茶油，一勺下去直接封神", shortTag: "胡麻猪油魂", strong: ["SX","GS","NX","NM","JX","HN","GZ","YN","FJ"], medium: ["SC","CQ","ZJ","AH"] }
      ]
    },
    {
      id: "q_dumpling_dip", category: "food", categoryLabel: "干饭灵魂",
      text: "热腾腾一盘饺子上桌，你手边的蘸料碟一般怎么调？",
      options: [
        { id: "opt_vinegar_garlic", label: "老老实实调一碟醋配蒜泥，再滴两滴香油", shortTag: "醋蒜香油党", strong: ["BJ","TJ","HE","SD","HA","LN","JL","HL","NM","SX","SN"], medium: ["GS","NX","XJ","AH","JS"] },
        { id: "opt_chili_oil", label: "必须浇红油辣椒加醋，或者直接泡酸汤红油", shortTag: "红油酸汤党", strong: ["SC","CQ","SN","GS","GZ","YN","HN","HB","JX"], medium: ["SX","HA","QH","XJ"] },
        { id: "opt_soy_simple", label: "蘸点酱油或辣椒酱，有时候干脆空口直接炫", shortTag: "酱油空口派", strong: ["GD","GX","HI","FJ","HK","MO","TW","SH","ZJ","JS"], medium: ["AH","JX"] }
      ]
    },
    {
      id: "q_sweet_soup", category: "food", categoryLabel: "干饭灵魂",
      text: "下午茶或饭后突然嘴馋，哪碗甜品最容易让你破戒？",
      options: [
        { id: "opt_canton_dessert", label: "双皮奶、杨枝甘露或绿豆沙，糖水铺是快乐老家", shortTag: "糖水续命党", strong: ["GD","HK","MO","GX","HI","FJ"], medium: ["TW","JX","HN"] },
        { id: "opt_ice_jelly", label: "冰粉、凉虾、凉糕，或者一碗热乎醪糟粉子", shortTag: "冰粉凉虾魂", strong: ["SC","CQ","GZ","YN","HB","HN"], medium: ["SN","GX"] },
        { id: "opt_jiangnan_sweet", label: "桂花糖藕、酒酿圆子，春天还得炫两口青团", shortTag: "桂花酒酿派", strong: ["SH","JS","ZJ","AH","TW"], medium: ["JX","FJ"] },
        { id: "opt_rare_dessert", label: "不太吃中式甜汤，解馋一般靠水果或者酸奶", shortTag: "水果酸奶派", strong: ["BJ","TJ","HE","SX","NM","LN","JL","HL","SD","HA","SN","GS","QH","NX","XJ","XZ"], medium: ["HB"] }
      ]
    },
    {
      id: "q_rice_porridge", category: "food", categoryLabel: "干饭灵魂",
      text: "胃里空落落想喝口热粥，家里最常端上来哪种？",
      options: [
        { id: "opt_canton_congee", label: "绵密生滚粥！皮蛋瘦肉、艇仔或海鲜粥安排上", shortTag: "生滚海鲜粥", strong: ["GD","HK","MO","FJ","HI","GX"], medium: ["TW","ZJ"] },
        { id: "opt_white_porridge", label: "一碗白米稀饭，配腐乳、咸鸭蛋和小咸菜", shortTag: "白粥配腐乳", strong: ["SH","JS","ZJ","AH","SC","CQ","HB","HN","JX","TW","GZ","YN"], medium: ["FJ","GD"] },
        { id: "opt_millet_corn", label: "金黄小米粥、玉米面糊糊，或者浓稠棒子面粥", shortTag: "小米玉米糊", strong: ["BJ","TJ","HE","SX","SD","HA","SN","NM","LN","JL","HL","GS","NX","QH","XJ"], medium: ["AH","JS"] }
      ]
    },
    {
      id: "q_pickle_style", category: "food", categoryLabel: "干饭灵魂",
      text: "家里冰箱或厨房角落，常年坐镇的“下饭神菜”是？",
      options: [
        { id: "opt_paocai", label: "老泡菜坛子！泡萝卜、酸豆角、酸笋随时捞一盘", shortTag: "泡菜坛子王", strong: ["SC","CQ","GZ","YN","HN","GX","HB","JX"], medium: ["SN","GD"] },
        { id: "opt_suancai", label: "大缸酸菜、咸蒜、蒜茄子，再来盒辣白菜配饭", shortTag: "大缸酸菜党", strong: ["HL","JL","LN","NM"], medium: ["HE","BJ","TJ","SD"] },
        { id: "opt_zhacai_meicai", label: "榨菜、梅干菜、萝卜干或榄菜，配粥能干两大碗", shortTag: "梅干菜榄菜", strong: ["ZJ","SH","JS","GD","FJ","AH","JX","HK","MO","TW"], medium: ["CQ","SC","HB"] },
        { id: "opt_jiangcai", label: "甜面酱蘸大葱、咸菜疙瘩，或者香喷喷油泼咸菜", shortTag: "大葱蘸酱派", strong: ["SD","HA","HE","BJ","TJ","SX","SN","GS","NX","QH","XJ"], medium: ["LN","NM"] }
      ]
    },
    {
      id: "q_fish_way", category: "food", categoryLabel: "干饭灵魂",
      text: "家里买回一条活鱼，大概率会以哪种姿势端上桌？",
      options: [
        { id: "opt_steamed_fish", label: "直接清蒸！淋上蒸鱼豉油和葱丝，热油一激搞定", shortTag: "清蒸原味党", strong: ["GD","HK","MO","FJ","ZJ","SH","HI","TW"], medium: ["JS","GX","SD"] },
        { id: "opt_spicy_fish", label: "水煮鱼、酸菜鱼、剁椒鱼头或酸汤鱼，越香越下饭", shortTag: "重口酸辣鱼", strong: ["SC","CQ","HN","GZ","HB","JX","YN","GX"], medium: ["AH","SN"] },
        { id: "opt_braised_fish", label: "红烧、炖大鱼，或者铁锅炖鱼顺便贴一圈玉米饼", shortTag: "铁锅炖鱼派", strong: ["HL","JL","LN","SD","HA","HE","BJ","TJ","AH","JS","SX","NM"], medium: ["HB","SH","ZJ"] },
        { id: "opt_less_fish", label: "内陆或高原长大的，家里平时真不算常吃鱼", shortTag: "吃鱼绝缘体", strong: ["XZ","QH","GS","NX","XJ","SX","SN"], medium: ["NM"] }
      ]
    },
    {
      id: "q_chicken_way", category: "food", categoryLabel: "干饭灵魂",
      text: "想吃顿硬核鸡肉解馋，脑子里第一个蹦出来的是？",
      options: [
        { id: "opt_white_cut", label: "皮脆肉嫩的白切鸡、盐焗鸡，或者清甜椰子鸡", shortTag: "白切盐焗魂", strong: ["GD","GX","HI","HK","MO","FJ","TW"], medium: ["ZJ"] },
        { id: "opt_dapanji", label: "大盘鸡、爆炒辣鸡、黄焖鸡，或者撕着吃的烧鸡", shortTag: "炒鸡大盘鸡", strong: ["XJ","SD","HA","HE","AH","JS","SN","GS","NX","SX"], medium: ["BJ","TJ"] },
        { id: "opt_mushroom_chicken", label: "热气腾腾小鸡炖蘑菇，或者硬核铁锅炖大鹅", shortTag: "小鸡炖蘑菇", strong: ["HL","JL","LN","NM"], medium: ["HE","BJ"] },
        { id: "opt_mouth_chicken", label: "红油口水鸡、辣子鸡、钵钵鸡，或鲜掉眉汽锅鸡", shortTag: "口水钵钵鸡", strong: ["SC","CQ","GZ","YN","HN","HB","JX"], medium: ["GX","SN"] }
      ]
    },
    {
      id: "q_duck_way", category: "food", categoryLabel: "干饭灵魂",
      text: "朋友问“今晚吃鸭子吗”，你默认对方说的是哪道？",
      options: [
        { id: "opt_roast_duck", label: "挂炉片皮烤鸭！荷叶饼卷葱丝蘸满甜面酱", shortTag: "片皮烤鸭派", strong: ["BJ","TJ","HE"], medium: ["SD","LN","JL","HL","NM","SX"] },
        { id: "opt_salted_duck", label: "斩半只盐水鸭或酱鸭，顺便配碗老鸭粉丝汤", shortTag: "斩半只鸭党", strong: ["JS","SH","ZJ","AH"], medium: ["JX","HB"] },
        { id: "opt_spicy_duck", label: "甜皮鸭、樟茶鸭、啤酒鸭，追剧必啃卤鸭脖", shortTag: "甜皮卤鸭派", strong: ["HB","SC","CQ","HN","JX","GZ","GX","YN"], medium: ["FJ","AH"] },
        { id: "opt_canton_duck", label: "油亮烧鹅、烧鸭，或者酸香柠檬鸭与姜母鸭", shortTag: "烧鹅姜母鸭", strong: ["GD","HK","MO","GX","FJ","TW","HI"], medium: ["ZJ"] }
      ]
    },
    {
      id: "q_cold_noodle", category: "food", categoryLabel: "干饭灵魂",
      text: "大热天没胃口吃热饭，哪碗冰爽凉拌主食能救命？",
      options: [
        { id: "opt_liangpi", label: "滑溜凉皮、筋道擀面皮或酿皮，多放面筋和醋", shortTag: "凉皮擀面皮", strong: ["SN","GS","NX","QH","XJ","HA","SX","HE","SD","BJ","TJ"], medium: ["NM","AH","JS"] },
        { id: "opt_cold_noodle_db", label: "带冰碴的酸甜冷面、大拉皮，晚上加份烤冷面", shortTag: "冰碴大冷面", strong: ["JL","HL","LN","NM"], medium: ["BJ","TJ","HE"] },
        { id: "opt_liangfen", label: "爽口冰凉粉、凉米线、鸡丝凉面或伤心凉粉", shortTag: "凉米线凉粉", strong: ["SC","CQ","YN","GZ","HB","HN"], medium: ["GX","SN"] },
        { id: "opt_cold_wonton", label: "冷面狠狠浇花生酱，或者来碗爽滑凉拌捞粉", shortTag: "花生酱冷面", strong: ["SH","JS","ZJ","GD","GX","FJ","HK","MO","TW","HI","JX"], medium: ["AH"] }
      ]
    },
    {
      id: "q_fruit_local", category: "food", categoryLabel: "干饭灵魂",
      text: "一到应季在老家便宜到论筐炫的水果，最像哪组？",
      options: [
        { id: "opt_tropical", label: "荔枝、龙眼、芒果、菠萝蜜，或者随手砍个椰子", shortTag: "热带水果王", strong: ["GD","GX","HI","FJ","TW","YN","HK","MO"], medium: ["GZ"] },
        { id: "opt_melon_grape", label: "甜到齁的哈密瓜、葡萄、红枣，或者脆甜苹果梨", shortTag: "瓜果甜到齁", strong: ["XJ","GS","SN","NX","SX","SD","HE","HA","QH"], medium: ["BJ","TJ","NM"] },
        { id: "opt_frozen_pear", label: "冬天啃冻梨冻柿子，还有姑娘果、沙果和大草莓", shortTag: "冻梨姑娘果", strong: ["HL","JL","LN","NM"], medium: ["HE","SD"] },
        { id: "opt_citrus_bayberry", label: "爆汁杨梅、枇杷，还有满山遍野的柑橘脐橙柚子", shortTag: "杨梅柑橘派", strong: ["ZJ","JX","HN","HB","SC","CQ","FJ","JS","SH","AH","GZ"], medium: ["GD","GX","YN"] }
      ]
    },
    {
      id: "q_tofu_style", category: "food", categoryLabel: "干饭灵魂",
      text: "老家菜场豆制品摊位上，最让你走不动道的是哪种？",
      options: [
        { id: "opt_stinky_tofu", label: "闻着上头的臭豆腐、毛豆腐、霉豆腐或鲜香腐乳", shortTag: "臭香豆腐党", strong: ["HN","ZJ","AH","JX","HB","GZ","YN","SC","CQ","TW","SH"], medium: ["JS","GX"] },
        { id: "opt_dried_tofu", label: "干豆腐卷大葱、薄豆腐皮，或者甜鲜素鸡烤麸", shortTag: "干豆腐烤麸", strong: ["LN","JL","HL","SH","JS","ZJ","SD","HE","BJ","TJ","HA"], medium: ["NM","AH"] },
        { id: "opt_fried_tofu", label: "酿豆腐、吸汁豆泡、腐竹，吃火锅必下炸响铃", shortTag: "酿豆腐响铃", strong: ["GD","GX","FJ","HK","MO","HI","ZJ","JX"], medium: ["HN","TW"] },
        { id: "opt_tofu_stew", label: "麻婆豆腐、嫩豆花配饭，或者外焦里嫩包浆豆腐", shortTag: "豆花包浆党", strong: ["SC","CQ","YN","GZ"], medium: ["SN","HB","HN"] }
      ]
    },
    {
      id: "q_mushroom_bamboo", category: "food", categoryLabel: "干饭灵魂",
      text: "一到山珍上市的季节，家里餐桌最疯狂的是哪种？",
      options: [
        { id: "opt_wild_mushroom", label: "各种野生菌子！见手青鸡枞松茸，冒着看小人风险也要炫", shortTag: "野生菌战士", strong: ["YN","SC","GZ","XZ"], medium: ["CQ","GX","QH"] },
        { id: "opt_bamboo_shoot", label: "春笋冬笋吃个够，晒成笋干或腌成酸笋同样封神", shortTag: "万物皆可笋", strong: ["ZJ","FJ","JX","GX","GD","AH","JS","SH","HN","SC","CQ","TW"], medium: ["HB","GZ"] },
        { id: "opt_wood_ear", label: "黑木耳、榛蘑、猴头菇或鲜香口蘑，炖菜少不了", shortTag: "榛蘑木耳派", strong: ["HL","JL","LN","NM","HE","SX","BJ","TJ","SD","HA","SN","GS"], medium: ["NX","XJ"] }
      ]
    },
    {
      id: "q_flatbread", category: "food", categoryLabel: "干饭灵魂",
      text: "路过碳水飘香的饼摊，哪种刚出炉的饼能把你勾走？",
      options: [
        { id: "opt_nang_mo", label: "芝麻烤馕、酥脆锅盔、白吉馍，夹满炖肉才过瘾", shortTag: "烤馕锅盔派", strong: ["XJ","SN","GS","QH","NX","SX"], medium: ["SC","CQ","HA","NM"] },
        { id: "opt_jianbing", label: "杂粮煎饼卷大葱，或者外酥里嫩的驴肉火烧", shortTag: "煎饼火烧党", strong: ["SD","HE","TJ","BJ","HA","LN","JL","HL"], medium: ["JS","AH","NM"] },
        { id: "opt_shaobing", label: "梅干菜扣肉饼、千层葱油饼，或者鸡蛋灌饼烧饼", shortTag: "葱油梅干饼", strong: ["ZJ","SH","JS","AH","HA","HB","JX","FJ","TW"], medium: ["GD","HN"] },
        { id: "opt_baba", label: "烤饵块、软糯粑粑、酥脆麦饼，或者鲜香蚝烙", shortTag: "饵块蚝烙派", strong: ["YN","GZ","SC","CQ","GX","GD","FJ","HI","HK","MO"], medium: ["HN","XZ"] }
      ]
    },
    {
      id: "q_local_soda", category: "food", categoryLabel: "干饭灵魂",
      text: "小时候夏天跑进小卖部，冰柜里必拿的快乐水是？",
      options: [
        { id: "opt_beibingyang", label: "经典橘子汽水，北冰洋、冰峰或珍珍喝完打气嗝", shortTag: "橘子汽水魂", strong: ["BJ","TJ","SN","SD","HE","HA","SX","GS"], medium: ["NM","NX"] },
        { id: "opt_da_bai_li", label: "大白梨、宏宝莱、格瓦斯，或者老牌八王寺汽水", shortTag: "大白梨回忆", strong: ["HL","JL","LN","NM","XJ"], medium: ["HE","BJ"] },
        { id: "opt_tianfu_erchang", label: "唯怡豆奶、酸甜刺梨汁，或者玻璃瓶荔枝汽水", shortTag: "唯怡刺梨汁", strong: ["CQ","SC","HB","GZ","YN","HN"], medium: ["SN","JX"] },
        { id: "opt_vita_coconut", label: "维他奶、椰汁、冰镇盐汽水，或者清爽沙士", shortTag: "维他盐汽水", strong: ["GD","HK","MO","HI","GX","SH","FJ","TW","ZJ","JS"], medium: ["AH","JX"] }
      ]
    },
    {
      id: "q_alcohol", category: "food", categoryLabel: "干饭灵魂",
      text: "逢年过节长辈一上酒桌，杯子里倒得最多的是哪种？",
      options: [
        { id: "opt_baijiu", label: "高度白酒！酱香浓香清香轮番上，主打一个实在", shortTag: "高度白酒局", strong: ["SC","CQ","GZ","SD","HA","AH","JS","SX","SN","HE","BJ","TJ","HB","HN","JX","LN","JL","HL","NM"], medium: ["GS","NX","YN"] },
        { id: "opt_huangjiu", label: "温一壶黄酒花雕，或者甜甜的糯米酒桂花米酒", shortTag: "黄酒米酒派", strong: ["ZJ","SH","JS","FJ","JX","GD","GX","HB","HN","TW"], medium: ["AH","YN"] },
        { id: "opt_beer_qingke", label: "扎啤原浆吨吨喝，或者大乌苏、青稞酒豪爽干杯", shortTag: "原浆青稞派", strong: ["SD","XJ","XZ","QH","HL","JL","LN","NM","GS"], medium: ["BJ","TJ","GD","HK","MO"] },
        { id: "opt_no_alcohol", label: "基本不怎么拼酒，桌上喝茶喝饮料照样聊嗨", shortTag: "以茶代酒党", strong: ["GD","HK","MO","FJ","TW","HI","ZJ","SH"], medium: ["GX","YN"] }
      ]
    },
    {
      id: "q_vermicelli", category: "food", categoryLabel: "干饭灵魂",
      text: "不管是炖大菜还是嗦碗粉，家里常囤哪种粉丝/粉条？",
      options: [
        { id: "opt_potato_starch", label: "筋道宽粉、土豆粉或红薯粉条，炖菜煮火锅绝配", shortTag: "宽粉粉条党", strong: ["HL","JL","LN","HA","SD","HE","SX","SN","BJ","TJ","NM","SC","CQ","GS","NX"], medium: ["AH","HB"] },
        { id: "opt_rice_vermicelli", label: "细米粉、酸笋螺蛳粉或过桥米线，滑溜吸汤汁", shortTag: "米线米粉魂", strong: ["GX","YN","HN","JX","GZ","GD","HI","FJ","TW"], medium: ["SC","CQ","HB"] },
        { id: "opt_mung_bean", label: "绿豆细粉丝！蒜蓉蒸扇贝、鸭血粉丝汤全靠它", shortTag: "绿豆粉丝派", strong: ["SD","JS","SH","ZJ","GD","FJ","HK","MO","AH"], medium: ["TJ","BJ"] }
      ]
    },
    {
      id: "q_lamb_freq", category: "food", categoryLabel: "干饭灵魂",
      text: "家里买羊肉的频率，大概处于哪个段位？",
      options: [
        { id: "opt_lamb_daily", label: "日常硬通货！手抓羊肉、烤全羊、泡馍百吃不厌", shortTag: "羊肉自由人", strong: ["NM","XJ","QH","NX","GS","XZ","SN"], medium: ["SX","BJ","TJ","YN"] },
        { id: "opt_lamb_winter", label: "天一冷就安排，涮羊肉、羊蝎子、羊汤进补必备", shortTag: "冬日羊汤党", strong: ["BJ","TJ","HE","SD","HA","SX","LN","JL","HL","SC","CQ","JS","ZJ","SH","GZ"], medium: ["AH","HB","HN"] },
        { id: "opt_lamb_rare", label: "平时几乎不碰，总觉得那股膻味有点劝退", shortTag: "膻味劝退党", strong: ["GD","GX","HI","FJ","JX","HN","HB","HK","MO","TW"], medium: ["ZJ","SH","AH"] }
      ]
    },
    {
      id: "q_baozi_filling", category: "food", categoryLabel: "干饭灵魂",
      text: "早上在包子铺排队，轮到你时最顺嘴点什么馅？",
      options: [
        { id: "opt_pork_scallion", label: "大个儿猪肉大葱、猪肉白菜，或者韭菜鸡蛋馅", shortTag: "猪肉大葱包", strong: ["BJ","TJ","HE","SD","HA","LN","JL","HL","NM","SX","SN","GS","NX","XJ"], medium: ["AH","JS"] },
        { id: "opt_sweet_meat", label: "皮薄爆汁鲜肉灌汤包、梅干菜肉，或蟹黄豆沙包", shortTag: "灌汤鲜肉包", strong: ["SH","JS","ZJ","AH","TW"], medium: ["HB","JX","FJ"] },
        { id: "opt_char_siu", label: "甜香叉烧包、爆浆流沙奶黄包，顺手拿块马拉糕", shortTag: "叉烧流沙包", strong: ["GD","HK","MO","GX","HI","FJ"], medium: ["TW"] },
        { id: "opt_spicy_bao", label: "酱肉包、芽菜肉包、粉丝辣包，或酥香烤包子", shortTag: "酱肉芽菜包", strong: ["SC","CQ","GZ","YN","HN","HB","JX","XJ"], medium: ["SN","GS"] }
      ]
    },
    {
      id: "q_noodle_broth", category: "food", categoryLabel: "干饭灵魂",
      text: "面条端上桌，你最抵抗不了哪种神仙吃法？",
      options: [
        { id: "opt_dry_mix", label: "重酱干拌！热干面、炸酱面、葱油拌面或燃面", shortTag: "干拌酱香党", strong: ["HB","BJ","TJ","SH","ZJ","SC","CQ","XJ","GD","FJ","TW"], medium: ["JS","HE"] },
        { id: "opt_clear_beef", label: "汤鲜面劲道！牛肉面、刀削面、臊子面或烩面", shortTag: "牛肉刀削派", strong: ["GS","SN","SX","HA","QH","NX","SD","HE","NM","CQ","SC"], medium: ["AH","JS","HB"] },
        { id: "opt_thin_soup", label: "清爽细面配现炒浇头，或者云吞面、沙茶面", shortTag: "浇头云吞面", strong: ["JS","SH","ZJ","GD","HK","MO","FJ","TW","HI"], medium: ["AH","GX"] }
      ]
    },
    {
      id: "q_snack_street", category: "food", categoryLabel: "干饭灵魂",
      text: "晚上逛小吃街减肥计划直接破产，你是败给哪摊了？",
      options: [
        { id: "opt_stinky_skewers", label: "爆汁黑臭豆腐、糖油粑粑，还有麻辣烫钵钵鸡", shortTag: "臭豆腐糖油", strong: ["HN","SC","CQ","HB","JX","GZ","YN"], medium: ["GX","AH"] },
        { id: "opt_oyster_fishball", label: "蚵仔煎、咖喱鱼蛋、萝卜牛杂，配鸡蛋仔清补凉", shortTag: "牛杂鸡蛋仔", strong: ["GD","HK","MO","FJ","TW","HI","GX"], medium: ["ZJ"] },
        { id: "opt_cold_grill", label: "铁板烤冷面、炸串狠刷甜辣酱，还有锅包肉焖子", shortTag: "烤冷面炸串", strong: ["HL","JL","LN","NM","SD","TJ","BJ","HE"], medium: ["HA"] },
        { id: "opt_liangpi_lamb", label: "滋滋羊肉串、软糯甑糕、炒凉粉，配杯杏皮茶", shortTag: "羊肉串甑糕", strong: ["SN","GS","XJ","NX","QH","HA","SX"], medium: ["XZ"] }
      ]
    },
    {
      id: "q_what_word", category: "dialect", categoryLabel: "嘴替暗号",
      text: "没听清朋友刚说了啥，你脱口而出的灵魂反问是？",
      options: [
        { id: "opt_sha", label: "“啥？”“干啥玩意儿？”，简单粗暴一个字", shortTag: "一个字说啥", strong: ["BJ","TJ","HE","LN","JL","HL","NM","SD","HA","SX","SN","GS","NX","QH","XJ"], medium: ["AH","JS"] },
        { id: "opt_shazi", label: "“啥子？”“咋子？”“么子？”或者拖长音问“嘛”", shortTag: "啥子么子派", strong: ["SC","CQ","GZ","YN","HN","HB","TJ"], medium: ["SN","JX"] },
        { id: "opt_matye", label: "“乜嘢啊？”或者自带问号拖音“咩啊？”", shortTag: "咩啊乜嘢派", strong: ["GD","HK","MO","GX"], medium: ["HI"] },
        { id: "opt_samme", label: "“啥物？”“啥米？”“啥个？”或者“什格？”", shortTag: "啥物啥米派", strong: ["SH","JS","ZJ","FJ","TW","HI"], medium: ["AH","JX"] }
      ]
    },
    {
      id: "q_no_have", category: "dialect", categoryLabel: "嘴替暗号",
      text: "东西找不着时，老家口语说“没有”通常怎么念？",
      options: [
        { id: "opt_meiyou", label: "“没得！”“没得事！”，听着特别干脆利落", shortTag: "没得事派", strong: ["SC","CQ","GZ","YN","HB","HN","SN","GS","JX","AH"], medium: ["BJ","HE","SD","HA"] },
        { id: "opt_mou", label: "一个字“冇（mou）”，干净利落绝不废话", shortTag: "一字说冇", strong: ["GD","GX","HK","MO","HI","HN","JX","FJ"], medium: ["TW","ZJ"] },
        { id: "opt_mmme", label: "“呒没”或“呒”，带着软糯的鼻音尾调", shortTag: "呒没软糯派", strong: ["SH","JS","ZJ","FJ","TW"], medium: ["AH"] },
        { id: "opt_mei_north", label: "“没（儿）”、“木有”或“莫有”，张口就来", shortTag: "木有莫有派", strong: ["BJ","TJ","HE","SD","HA","SX","NM","LN","JL","HL","SN","GS","NX","QH","XJ"], medium: ["AH"] }
      ]
    },
    {
      id: "q_sweet_potato", category: "dialect", categoryLabel: "嘴替暗号",
      text: "冬天街边推车烤得流蜜的那种根茎，你平时管它叫？",
      options: [
        { id: "opt_digua", label: "烤“地瓜”！一闻到焦糖味就走不动道", shortTag: "烤地瓜派", strong: ["SD","LN","JL","HL","FJ","TW","HE","TJ","BJ","NM"], medium: ["JS","ZJ"] },
        { id: "opt_hongshu", label: "烤“红薯”或“红苕”，冬天暖手神器", shortTag: "红薯红苕派", strong: ["SC","CQ","HA","AH","HB","HN","JS","SN","GS","SX","GZ","YN"], medium: ["HE","JX"] },
        { id: "opt_fanshu", label: "叫“番薯”或“山芋”，从小这么喊到大", shortTag: "番薯山芋派", strong: ["GD","GX","HI","HK","MO","ZJ","SH","JS","FJ","JX","TW"], medium: ["AH"] }
      ]
    },
    {
      id: "q_cilantro", category: "dialect", categoryLabel: "嘴替暗号",
      text: "火锅和汤面里那把让人爱恨交织的绿叶菜，老家叫它？",
      options: [
        { id: "opt_xiangcai", label: "就叫“香菜”，爱的人加满、恨的人秒挑", shortTag: "叫香菜派", strong: ["BJ","TJ","HE","SX","NM","LN","JL","HL","SD","HA","SH","JS","ZJ","AH","HB","HN","JX","SN","GS","QH","NX","XJ","SC","CQ"], medium: ["GZ","YN"] },
        { id: "opt_yansui", label: "习惯叫“芫荽（yán sui）”，听着带点古风", shortTag: "叫芫荽派", strong: ["GD","GX","HI","FJ","HK","MO","TW","SC","CQ","YN","GZ"], medium: ["ZJ","JX","HN"] }
      ]
    },
    {
      id: "q_kid_word", category: "dialect", categoryLabel: "嘴替暗号",
      text: "过年家里跑来跑去的小朋友，长辈们一般怎么喊？",
      options: [
        { id: "opt_xiaohair", label: "“小孩儿”、“小屁孩”，调皮了就喊“熊孩子”", shortTag: "小屁孩派", strong: ["BJ","TJ","HE","SD","HA","LN","JL","HL","NM","SX"], medium: ["SN","GS","XJ"] },
        { id: "opt_wawa", label: "“娃娃”、“细娃儿”、“细伢子”或者“伢儿”", shortTag: "娃娃细伢子", strong: ["SC","CQ","GZ","YN","SN","GS","QH","NX","HN","HB","JX","ZJ"], medium: ["SX","XJ","AH"] },
        { id: "opt_sai_lou", label: "“细路仔”、“靓仔”，或者甜甜地喊“囡囡/囝囝”", shortTag: "细路仔囡囡", strong: ["GD","HK","MO","GX","HI","FJ","TW","SH","JS","ZJ"], medium: ["JX"] }
      ]
    },
    {
      id: "q_sleep_word", category: "dialect", categoryLabel: "嘴替暗号",
      text: "熬夜熬到睁不开眼，在老家说“去睡觉”怎么讲？",
      options: [
        { id: "opt_shuijiao", label: "“睡觉去”或者“先眯一会儿”，标准直球", shortTag: "眯一会儿派", strong: ["BJ","TJ","HE","SX","NM","LN","JL","HL","SD","HA","SN","GS","QH","NX","XJ","AH","JS"], medium: ["HB"] },
        { id: "opt_shui_ke", label: "“睡瞌睡”、“困觉”或者“去困告咯”", shortTag: "困觉睡瞌睡", strong: ["SH","JS","ZJ","SC","CQ","GZ","YN","HN","HB","JX","AH"], medium: ["TW","FJ"] },
        { id: "opt_fan_gaau", label: "“瞓觉（fan gaau）”或者直接说“去困了”", shortTag: "瞓觉去困派", strong: ["GD","HK","MO","GX","HI","FJ","TW"], medium: ["JX"] }
      ]
    },
    {
      id: "q_awesome_word", category: "dialect", categoryLabel: "嘴替暗号",
      text: "朋友干了件超牛的事，你脱口而出夸人的最高赞美是？",
      options: [
        { id: "opt_niubi_north", label: "“真牛！”“杠杠的！”“贼拉厉害，直接绝了！”", shortTag: "杠杠贼厉害", strong: ["BJ","TJ","HE","LN","JL","HL","NM","SD","HA","SX","SN"], medium: ["GS","NX","XJ"] },
        { id: "opt_bazha", label: "“巴适得板！”“霸道！”“扎实”或者夸一句“拐”", shortTag: "巴适霸道派", strong: ["SC","CQ","GZ","YN","HB","HN"], medium: ["SN","GX"] },
        { id: "opt_sai_lei", label: "“好犀利！”“猴赛雷！”“真劲”或者“攒劲”", shortTag: "犀利猴赛雷", strong: ["GD","HK","MO","GX","HI","FJ","TW"], medium: ["ZJ"] },
        { id: "opt_lingguang", label: "“真结棍！”“灵光！”“来塞”或“厉害得来”", shortTag: "结棍灵光派", strong: ["SH","JS","ZJ","AH"], medium: ["JX","FJ"] }
      ]
    },
    {
      id: "q_slippers", category: "dialect", categoryLabel: "嘴替暗号",
      text: "下楼拿个快递随脚套上的凉拖，老家最顺口叫它？",
      options: [
        { id: "opt_tuoxie", label: "规规矩矩叫“拖鞋”，没那么多花活", shortTag: "标准叫拖鞋", strong: ["BJ","TJ","HE","SX","NM","LN","JL","HL","SD","HA","SH","JS","ZJ","AH","HB","HN","JX","SN","GS","QH","NX","XJ"], medium: ["SC","CQ"] },
        { id: "opt_haier", label: "叫“拖孩”、“趿拉板儿”或者随口喊“拖板”", shortTag: "趿拉板儿派", strong: ["BJ","TJ","HE","SD","HA","LN","JL","HL","NM","SC","CQ","GZ","YN"], medium: ["SN","SX"] },
        { id: "opt_tuo_hai", label: "人字拖、蓝白拖常年焊脚上，老一辈也叫“屐”", shortTag: "人字拖焊脚", strong: ["GD","GX","HI","FJ","HK","MO","TW"], medium: ["ZJ","JX"] }
      ]
    },
    {
      id: "q_soap_word", category: "dialect", categoryLabel: "嘴替暗号",
      text: "洗手洗衣服用的那块肥皂，家里老人还留着哪种叫法？",
      options: [
        { id: "opt_yizi", label: "叫“胰子”或“洋胰子”，一听就有年代感", shortTag: "叫胰子暗号", strong: ["BJ","TJ","HE","SD","HA","LN","JL","HL","NM","SX","SN","GS"], medium: ["AH","JS"] },
        { id: "opt_feizao", label: "从小就叫“肥皂”或“香皂”，基本没别的词", shortTag: "标准叫肥皂", strong: ["SH","JS","ZJ","AH","HB","HN","JX","SC","CQ","GZ","YN","FJ","QH","NX","XJ"], medium: ["GD","GX"] },
        { id: "opt_faan_gaan", label: "听长辈喊过“番枧”、“雪文”或者“药皂”", shortTag: "番枧雪文派", strong: ["GD","HK","MO","GX","HI","FJ","TW"], medium: ["ZJ"] }
      ]
    },
    {
      id: "q_spoon_word", category: "dialect", categoryLabel: "嘴替暗号",
      text: "喝汤用的那把瓷勺，你在饭桌上一般喊它啥？",
      options: [
        { id: "opt_shaozi", label: "“勺子”或“汤勺”，递一下勺子就行", shortTag: "标准叫勺子", strong: ["BJ","TJ","HE","SX","NM","LN","JL","HL","SD","HA","SN","GS","QH","NX","XJ","HB","HN"], medium: ["AH","JS"] },
        { id: "opt_tiaogeng", label: "脱口而出叫“调羹”，说勺子反而愣一下", shortTag: "叫调羹暗号", strong: ["SH","JS","ZJ","AH","FJ","JX","TW","GD","HK","MO"], medium: ["HB","HN","SC"] },
        { id: "opt_piaoer", label: "习惯叫“瓢羹”、“汤匙”或者“匙羹”", shortTag: "瓢羹汤匙派", strong: ["SC","CQ","GZ","YN","GD","GX","HK","MO","HI","TW","FJ"], medium: ["HN","JX"] }
      ]
    },
    {
      id: "q_doing_what", category: "dialect", categoryLabel: "嘴替暗号",
      text: "给死党发微信查岗问“你在干嘛”，老家话怎么发语音？",
      options: [
        { id: "opt_ganha", label: "“干哈呢？”“干嘛呢？”或者来一句“弄啥嘞？”", shortTag: "干哈弄啥嘞", strong: ["LN","JL","HL","NM","BJ","TJ","HE","HA","SD"], medium: ["SX","AH"] },
        { id: "opt_gaoshazi", label: "“搞啥子哦？”“做啥子？”或者“在搞哪样？”", shortTag: "搞啥子哦派", strong: ["SC","CQ","GZ","YN","HB","HN","SN"], medium: ["JX","GX"] },
        { id: "opt_zou_mat", label: "“做紧咩啊？”“搞咩？”或者问“你在创啥？”", shortTag: "做紧咩创啥", strong: ["GD","HK","MO","GX","HI","FJ","TW"], medium: ["JX"] },
        { id: "opt_zuo_sa", label: "“做啥啦？”“搞什么名堂？”或“作什格？”", shortTag: "搞啥名堂派", strong: ["SH","JS","ZJ","AH"], medium: ["JX","FJ"] }
      ]
    },
    {
      id: "q_yesterday", category: "dialect", categoryLabel: "嘴替暗号",
      text: "跟人聊起“昨天”发生的事，方言里怎么顺口带过？",
      options: [
        { id: "opt_zuoer", label: "“昨儿”、“昨个儿”，老一辈还会说“夜儿个”", shortTag: "昨儿夜儿个", strong: ["BJ","TJ","HE","SD","HA","LN","JL","HL","NM","SX","SN"], medium: ["GS","NX"] },
        { id: "opt_zuotian_sw", label: "就说“昨天”、“昨日”，偶尔带一句“昨儿天”", shortTag: "昨日昨儿天", strong: ["SC","CQ","GZ","YN","HB","HN","JX","AH","JS","QH","XJ"], medium: ["ZJ","FJ"] },
        { id: "opt_kam_jat", label: "念“琴日”、“昨暝”或者“昨日子”", shortTag: "琴日昨暝派", strong: ["GD","HK","MO","GX","HI","FJ","TW","SH","ZJ"], medium: ["JS"] }
      ]
    },
    {
      id: "q_father_call", category: "dialect", categoryLabel: "嘴替暗号",
      text: "除了标准普通话的“爸爸”，老家还常听见怎么喊父亲？",
      options: [
        { id: "opt_die_da", label: "听过叫“爹”、“达”、“大大”或“老汉儿”", shortTag: "爹达老汉儿", strong: ["SD","HA","HE","SX","SN","GS","NX","SC","CQ","AH","JS"], medium: ["HB","HN","YN","GZ"] },
        { id: "opt_laoba", label: "常喊“老爸”、“阿爸”、“爸比”或者“阿爹”", shortTag: "老爸阿爸派", strong: ["GD","GX","HI","FJ","HK","MO","TW","SH","ZJ","JS","JX"], medium: ["HN","HB"] },
        { id: "opt_just_ba", label: "基本从头到尾就喊“爸”、“爸爸”或“老爹”", shortTag: "直球喊老爸", strong: ["BJ","TJ","LN","JL","HL","NM","XJ","QH","XZ"], medium: ["HE","SD","HA"] }
      ]
    },
    {
      id: "q_grandpa_call", category: "dialect", categoryLabel: "嘴替暗号",
      text: "逢年过节去给父亲的爸爸拜年，你平时怎么称呼他？",
      options: [
        { id: "opt_yeye", label: "从小就喊“爷爷”或者简短亲昵地喊“爷”", shortTag: "标准喊爷爷", strong: ["BJ","TJ","HE","SX","NM","LN","JL","HL","SD","HA","SH","JS","ZJ","AH","HB","HN","JX","SC","CQ","GZ","YN","SN","GS","QH","NX","XJ"], medium: ["GX"] },
        { id: "opt_agong", label: "家里习惯喊“阿公”或“公公”，偶尔也叫爷爷", shortTag: "喊阿公暗号", strong: ["GD","HK","MO","FJ","TW","HI","GX","ZJ"], medium: ["JX","HN"] }
      ]
    },
    {
      id: "q_sunflower_seed", category: "dialect", categoryLabel: "嘴替暗号",
      text: "过年茶几上堆成小山的瓜子，你们家最常买哪种？",
      options: [
        { id: "opt_kuihua", label: "大颗饱满葵花籽，五香、焦糖、原味轮着嗑", shortTag: "大葵花籽党", strong: ["NM","XJ","GS","NX","QH","HL","JL","LN","BJ","TJ","HE","SD","HA","SX","SN","AH","JS","SH","ZJ"], medium: ["HB","SC"] },
        { id: "opt_red_melon", label: "喜庆红瓜子、黑西瓜子，或者炒香的南瓜子", shortTag: "红黑西瓜子", strong: ["GD","GX","HK","MO","HI","FJ","TW","JX","HN","YN","GZ"], medium: ["ZJ","SC","CQ"] }
      ]
    },
    {
      id: "q_rain_word", category: "dialect", categoryLabel: "嘴替暗号",
      text: "窗外突然噼里啪啦掉雨点，收衣服时家里人会喊？",
      options: [
        { id: "opt_xiayu", label: "“下雨了！”“下雨咯！”，赶紧收衣服", shortTag: "喊下雨了派", strong: ["BJ","TJ","HE","SX","NM","LN","JL","HL","SD","HA","SN","GS","QH","NX","XJ","SC","CQ","GZ","YN","HB","HN","AH"], medium: ["JS"] },
        { id: "opt_luoyu", label: "“落雨啦！”或者“落水啦！”，快去收衫", shortTag: "喊落雨啦派", strong: ["GD","HK","MO","GX","HI","FJ","TW","SH","ZJ","JS","JX","HN"], medium: ["AH","HB"] }
      ]
    },
    {
      id: "q_dehumidifier", category: "climate", categoryLabel: "体感暴击",
      text: "家里添置家电时，哪台机器在你老家属于“保命刚需”？",
      options: [
        { id: "opt_need_dehum", label: "除湿机和烘干机！不然被子摸起来像刚捞上岸", shortTag: "除湿机续命", strong: ["GD","GX","HI","FJ","HK","MO","TW","ZJ","SH","JS","JX","HN"], medium: ["HB","AH","SC","CQ"] },
        { id: "opt_need_humid", label: "加湿器必须安排！不然冬天干到半夜流鼻血", shortTag: "加湿器保命", strong: ["BJ","TJ","HE","SX","NM","LN","JL","HL","SD","HA","SN","GS","QH","NX","XJ","XZ"], medium: ["AH"] },
        { id: "opt_neither", label: "都用不上，老家湿度刚刚好，没那么极端", shortTag: "湿度舒适区", strong: ["YN","GZ","SC","CQ","HB","AH"], medium: ["SD","JS","HA"] }
      ]
    },
    {
      id: "q_icy_road", category: "climate", categoryLabel: "体感暴击",
      text: "冬天早八出门赶路，路面结冰变“天然溜冰场”常见吗？",
      options: [
        { id: "opt_ice_common", label: "太常见了！防滑鞋配企鹅小碎步，滑倒绝不松手机", shortTag: "冰雪企鹅步", strong: ["HL","JL","LN","NM","XJ","QH","XZ","GS","NX","SX","HE","BJ","TJ"], medium: ["SD","SN","HA"] },
        { id: "opt_ice_rare", label: "平时还好，只有极少数寒潮或冻雨天才偶尔结冰", shortTag: "偶遇冻雨派", strong: ["HA","SD","AH","JS","SH","ZJ","HB","HN","JX","GZ","SN"], medium: ["SC","CQ"] },
        { id: "opt_no_ice", label: "人生字典里几乎没出现过“路面结冰”这四个字", shortTag: "无冰温暖区", strong: ["GD","GX","HI","FJ","HK","MO","TW","YN"], medium: ["SC","CQ"] }
      ]
    },
    {
      id: "q_summer_heat", category: "climate", categoryLabel: "体感暴击",
      text: "三伏天大中午走出空调房，老家的热属于哪种攻击？",
      options: [
        { id: "opt_furnace", label: "40℃火炉桑拿模式！连半夜吹来的风都是烫的", shortTag: "桑拿火炉区", strong: ["CQ","HB","HN","JX","ZJ","SH","JS","AH","FJ","GD","GX","HI","HA"], medium: ["SC","SN","SD"] },
        { id: "opt_dry_heat", label: "太阳底下干烤暴晒，但钻进树荫立刻凉快十度", shortTag: "树荫凉快党", strong: ["BJ","TJ","HE","SX","SN","GS","NX","XJ","SD","NM"], medium: ["HA","LN"] },
        { id: "opt_cool_summer", label: "天然避暑胜地！夏天甚至不用怎么开空调", shortTag: "天然空调房", strong: ["YN","GZ","QH","XZ","HL","JL","NM"], medium: ["LN","GS","SX"] }
      ]
    },
    {
      id: "q_spring_flower", category: "climate", categoryLabel: "体感暴击",
      text: "春天朋友圈摄影大赛开赛，你老家刷屏最多的是哪种花？",
      options: [
        { id: "opt_kapok_boug", label: "热烈的木棉花、三角梅、紫荆花，或者满树凤凰花", shortTag: "木棉三角梅", strong: ["GD","GX","HI","FJ","HK","MO","TW","YN"], medium: ["GZ"] },
        { id: "opt_rapeseed_sakura", label: "大片金黄油菜花海、浪漫樱花、桃花或漫山杜鹃", shortTag: "油菜花樱花", strong: ["HB","JX","ZJ","JS","SH","AH","SC","CQ","GZ","YN","HN","SN","QH"], medium: ["FJ","GD"] },
        { id: "opt_peach_lilac", label: "报春迎春花、满院丁香、梨花、牡丹或榆叶梅", shortTag: "丁香牡丹派", strong: ["BJ","TJ","HE","SD","HA","SX","LN","JL","HL","NM","GS","NX","XJ"], medium: ["SN","AH"] }
      ]
    },
    {
      id: "q_catkins", category: "climate", categoryLabel: "体感暴击",
      text: "每年四五月出门，老家会不会下起漫天飞舞的“杨柳絮雪”？",
      options: [
        { id: "opt_heavy_catkins", label: "鼻炎人噩梦！杨柳絮糊一脸，戴两层口罩都挡不住", shortTag: "杨柳絮噩梦", strong: ["BJ","TJ","HE","SD","HA","SX","SN","JS","AH","LN","JL","HL","NM","GS","NX","XJ"], medium: ["HB","SH"] },
        { id: "opt_no_catkins", label: "几乎没见过，只在网上看别人吐槽杨柳絮", shortTag: "无絮净土区", strong: ["GD","GX","HI","FJ","HK","MO","TW","YN","GZ","SC","CQ","HN","JX","ZJ","XZ","QH"], medium: ["HB","SH"] }
      ]
    },
    {
      id: "q_temp_swing", category: "climate", categoryLabel: "体感暴击",
      text: "老家穿衣有没有“早穿棉袄午穿纱”的魔幻温差？",
      options: [
        { id: "opt_huge_swing", label: "太真实了！早上冻得发抖，中午恨不得穿短袖", shortTag: "一日跨两季", strong: ["XJ","XZ","QH","GS","NX","NM","YN","SX"], medium: ["SN","GZ","SC","HE"] },
        { id: "opt_small_swing", label: "温差挺温柔的，早晚穿同一套衣服完全没压力", shortTag: "温差稳定区", strong: ["GD","GX","HI","FJ","HK","MO","TW","SH","JS","ZJ","HB","HN","JX","CQ","SD","TJ"], medium: ["BJ","HA","AH","LN"] }
      ]
    },
    {
      id: "q_dry_clothes", category: "climate", categoryLabel: "体感暴击",
      text: "家里洗完一大桶衣服，通常靠什么“黑科技”晾干？",
      options: [
        { id: "opt_pole_out", label: "阳台晾衣架，或者直接用长竹竿伸出窗外晒太阳", shortTag: "窗外晒衣派", strong: ["SH","JS","ZJ","GD","HK","MO","FJ","TW","HB","HN","JX","SC","CQ","GX","HI","AH"], medium: ["GZ","YN"] },
        { id: "opt_indoor_radiator", label: "冬天全靠暖气片！搭在旁边睡一觉起来干得脆生", shortTag: "暖气片速干", strong: ["BJ","TJ","HE","SX","NM","LN","JL","HL","SD","SN","GS","QH","NX","XJ"], medium: ["HA"] }
      ]
    },
    {
      id: "q_mosquito", category: "climate", categoryLabel: "体感暴击",
      text: "一年十二个月里，你大概有多久要跟蚊子斗智斗勇？",
      options: [
        { id: "opt_all_year_mosq", label: "全年无休！大冬天盖着厚被子还能听见蚊子嗡嗡叫", shortTag: "冬日还有蚊", strong: ["GD","GX","HI","FJ","HK","MO","TW","YN"], medium: ["ZJ","JX","HN"] },
        { id: "opt_half_year_mosq", label: "春末到秋初大约半年，电蚊香液一瓶接一瓶", shortTag: "夏秋灭蚊战", strong: ["SH","JS","ZJ","AH","HB","HN","JX","SC","CQ","GZ","HA","SD","BJ","TJ","HE","SN"], medium: ["SX","LN"] },
        { id: "opt_short_mosq", label: "也就盛夏一两个月，其他时间几乎见不到蚊子", shortTag: "少蚊幸福区", strong: ["XZ","QH","GS","NX","XJ","NM","HL","JL"], medium: ["LN","SX","YN"] }
      ]
    },
    {
      id: "q_bowl_size", category: "habit", categoryLabel: "出厂设置",
      text: "在家里吃顿正餐，你手里端着的那只饭碗有多大？",
      options: [
        { id: "opt_big_bowl", label: "豪迈大海碗！装面条烩菜泡馍，一只碗顶别人三碗", shortTag: "豪迈大海碗", strong: ["SN","SX","HA","SD","HE","GS","NX","QH","XJ","NM","LN","JL","HL","BJ","TJ"], medium: ["HB","SC"] },
        { id: "opt_small_bowl", label: "精致小巧饭碗，吃完再添，主打一个优雅慢吃", shortTag: "精致小饭碗", strong: ["GD","HK","MO","FJ","ZJ","SH","JS","GX","HI","TW","JX","HN","SC","CQ","GZ","YN","AH"], medium: ["HB"] }
      ]
    },
    {
      id: "q_dinner_time", category: "habit", categoryLabel: "出厂设置",
      text: "平时在家几点喊你“吃饭了”，你觉得最正常？",
      options: [
        { id: "opt_early_dinner", label: "五点半到六点半准时开饭，七点吃都算晚饭拖堂", shortTag: "准点早开饭", strong: ["SH","JS","ZJ","AH","SD","LN","JL","HL","BJ","TJ","HE","HA","SX","HB","HN","JX","SC","CQ"], medium: ["FJ","GZ"] },
        { id: "opt_late_dinner", label: "七点半到九点才上桌司空见惯，夜生活才刚热身", shortTag: "九点开饭党", strong: ["XJ","XZ","GD","HK","MO","GX","HI","QH","GS"], medium: ["YN","TW","FJ"] }
      ]
    },
    {
      id: "q_market_word", category: "habit", categoryLabel: "出厂设置",
      text: "周末去露天大集市囤年货买特产，老家管这叫什么？",
      options: [
        { id: "opt_ganji", label: "“赶集”或“赶大集”，逢五排十热闹得不行", shortTag: "赶大集达人", strong: ["SD","HE","HA","BJ","TJ","LN","JL","HL","NM","SX","SN","GS","NX","AH","JS"], medium: ["XJ","QH"] },
        { id: "opt_ganchang", label: "叫“赶场”或者“赶街（gāi）”，背个背篓去采购", shortTag: "赶场赶街派", strong: ["SC","CQ","GZ","YN","HB","HN"], medium: ["SN","GX"] },
        { id: "opt_chenxu", label: "喊“趁墟”、“赶墟”或者直接叫“行街市”", shortTag: "趁墟行街市", strong: ["GD","GX","HI","FJ","JX","HK","MO","TW"], medium: ["HN","ZJ"] },
        { id: "opt_maicai", label: "就是去买菜逛菜场，平时没啥“赶集”概念", shortTag: "都市逛菜场", strong: ["SH","BJ","TJ","ZJ","JS","HK","MO"], medium: ["GD","CQ"] }
      ]
    },
    {
      id: "q_water_temp", category: "habit", categoryLabel: "出厂设置",
      text: "走进餐厅服务员问喝什么水，你的身体最诚实的选择？",
      options: [
        { id: "opt_hot_water", label: "给我倒杯热水或温水！大夏天喝冰水胃会抗议", shortTag: "温热水信徒", strong: ["BJ","TJ","HE","SX","NM","LN","JL","HL","SD","HA","SH","JS","ZJ","AH","HB","HN","JX","SC","CQ","GZ","YN","SN","GS","QH","NX","XJ","XZ"], medium: ["FJ","GD"] },
        { id: "opt_iced_drink", label: "冰水加满！冻柠茶和冰饮一年四季都能直接炫", shortTag: "四季冰饮魂", strong: ["GD","HK","MO","TW","HI","GX","FJ"], medium: ["SH","ZJ"] }
      ]
    },
    {
      id: "q_nap_habit", category: "habit", categoryLabel: "出厂设置",
      text: "在老家上学和上班，中午“睡午觉”是不是头等大事？",
      options: [
        { id: "opt_strict_nap", label: "神圣不可侵犯！中午必须拉窗帘实打实睡一两小时", shortTag: "午睡神圣党", strong: ["GD","GX","HI","FJ","HN","HB","JX","SC","CQ","GZ","YN","HA","SD","SN","AH","JS","ZJ","TW"], medium: ["HE","SX"] },
        { id: "opt_casual_nap", label: "没那么执着，午休时间挺短，趴一会儿或刷手机", shortTag: "轻度午休派", strong: ["BJ","TJ","SH","LN","JL","HL","NM","HK","MO","XJ","XZ","QH","GS"], medium: ["ZJ","HE"] }
      ]
    },
    {
      id: "q_commute_bike", category: "habit", categoryLabel: "出厂设置",
      text: "早高峰站在老家路口，最壮观的通勤画面是哪种？",
      options: [
        { id: "opt_ebike_army", label: "绿灯一亮，浩浩荡荡的电动自行车大军齐刷刷起步", shortTag: "电驴大军派", strong: ["GX","GD","FJ","ZJ","JS","AH","SD","HA","HE","HB","HN","JX","SC","YN","TW"], medium: ["SH","TJ"] },
        { id: "opt_moto_hill", label: "摩托车轰鸣穿梭、爬坡公交，甚至轻轨穿楼而过", shortTag: "摩托爬坡派", strong: ["CQ","GZ","YN","GD","GX","HI","TW","FJ"], medium: ["SC","HN","JX"] },
        { id: "opt_car_subway", label: "地铁、私家车或者暖气足足的公交占主流", shortTag: "地铁私车派", strong: ["BJ","SH","TJ","HK","MO","LN","JL","HL","NM","XJ","SN","SX"], medium: ["GD","ZJ","JS"] }
      ]
    },
    {
      id: "q_living_room", category: "habit", categoryLabel: "出厂设置",
      text: "推开老家客厅或堂屋大门，最显眼的C位装备是？",
      options: [
        { id: "opt_tea_table", label: "一整套实木功夫茶桌配烧水盘，进门先坐下泡茶", shortTag: "客厅功夫茶", strong: ["FJ","GD","TW","GX","HI","HK","MO","ZJ","JX"], medium: ["HN","YN"] },
        { id: "opt_fire_table", label: "冬天罩着厚棉被的烤火桌，或者暖烘烘的火塘", shortTag: "烤火桌续命", strong: ["HN","HB","GZ","SC","CQ","YN","JX","AH"], medium: ["GX","SN","XZ"] },
        { id: "opt_kang_sofa", label: "热乎大炕，或者紧挨着暖气片的沙发茶几组合", shortTag: "暖气大炕派", strong: ["HL","JL","LN","NM","HE","SD","HA","SX","SN","BJ","TJ","GS","NX","QH","XJ"], medium: ["SH","JS"] }
      ]
    },
    {
      id: "q_park_activity", category: "habit", categoryLabel: "出厂设置",
      text: "早上七点路过老家公园，大爷大妈的晨练画风更像？",
      options: [
        { id: "opt_yangge_whip", label: "扭秧歌、甩响鞭、踢毽子，冬天甚至有人破冰冬泳", shortTag: "秧歌冬泳派", strong: ["HL","JL","LN","NM","BJ","TJ","HE","SD","SX"], medium: ["HA","SN"] },
        { id: "opt_tea_mahjong", label: "泡杯盖碗茶摆龙门阵，树荫下露天支起麻将桌", shortTag: "露天麻将茶", strong: ["SC","CQ","GZ","YN","HB","HN"], medium: ["SN","GX"] },
        { id: "opt_morning_tea", label: "慢悠悠饮早茶看报纸、公园听戏，或者整齐打太极", shortTag: "早茶听戏派", strong: ["GD","HK","MO","GX","FJ","SH","JS","ZJ","TW","HI"], medium: ["AH","JX"] }
      ]
    },
    {
      id: "q_window_screen", category: "habit", categoryLabel: "出厂设置",
      text: "抬头看看老家居民楼的窗户，最熟悉的是哪种构造？",
      options: [
        { id: "opt_flower_cage", label: "凸出墙面的“防盗网花笼”，种花晾衣两不误", shortTag: "防盗网花笼", strong: ["GD","GX","FJ","HI","HN","JX","HB","SC","CQ","GZ","ZJ","TW","HK","MO"], medium: ["AH","JS"] },
        { id: "opt_double_glass", label: "厚实双层或三层中空保暖大窗，严丝合缝防漏风", shortTag: "三层保暖窗", strong: ["HL","JL","LN","NM","XJ","QH","GS","NX","BJ","TJ","HE","SX","SD","HA","SN"], medium: ["SH","JS"] }
      ]
    },
    {
      id: "q_shower_freq", category: "habit", categoryLabel: "出厂设置",
      text: "大冬天洗澡频率这个千古谜题，你在老家属于哪一派？",
      options: [
        { id: "opt_daily_shower", label: "天塌下来也要天天洗！不洗澡我根本上不了床", shortTag: "天天洗澡党", strong: ["GD","GX","HI","FJ","HK","MO","TW","YN"], medium: ["ZJ","SH","JX","HN"] },
        { id: "opt_2_3_days", label: "两三天洗一次挺正常，视出汗情况灵活安排", shortTag: "佛系两天洗", strong: ["SH","JS","ZJ","AH","HB","HN","JX","SC","CQ","GZ","BJ","TJ","SD","HA","HE","SN","SX"], medium: ["LN","JL","HL"] },
        { id: "opt_weekly_bath", label: "冬天太冷没必要天天冲，一周去澡堂大搓一顿才爽", shortTag: "每周大搓党", strong: ["HL","JL","LN","NM","GS","QH","NX","XJ","XZ"], medium: ["HE","SX","HA","SD"] }
      ]
    },
    {
      id: "q_winter_solstice", category: "festival", categoryLabel: "过节画风",
      text: "一到冬至这天，全家人默契端上桌的仪式感食物是？",
      options: [
        { id: "opt_dz_dumpling", label: "热腾腾饺子管够！长辈总念叨“不吃会冻耳朵”", shortTag: "冬至饺子派", strong: ["BJ","TJ","HE","SX","NM","LN","JL","HL","SD","HA","SN","GS","QH","NX","XJ"], medium: ["AH","JS"] },
        { id: "opt_dz_tangyuan", label: "软糯汤圆或咸汤圆，有的家庭还会加烧腊年糕", shortTag: "冬至汤圆派", strong: ["GD","GX","HI","FJ","HK","MO","TW","ZJ","SH","JS","JX","HN","HB"], medium: ["AH","GZ","YN"] },
        { id: "opt_dz_lamb", label: "奶白热乎羊肉汤锅！冬至不喝羊汤总觉少点啥", shortTag: "冬至羊汤派", strong: ["SC","CQ","SD","JS","GZ","YN"], medium: ["SN","HA","HB"] }
      ]
    },
    {
      id: "q_lantern_festival", category: "festival", categoryLabel: "过节画风",
      text: "元宵节煮一锅白白胖胖的小球，你们家吃的是哪种？",
      options: [
        { id: "opt_gun_yuanxiao", label: "摇滚出来的元宵！表皮带点干粉，常有山楂五仁馅", shortTag: "摇滚元宵派", strong: ["BJ","TJ","HE","SX","NM","LN","JL","HL","SD","HA","SN","GS","NX","XJ"], medium: ["AH"] },
        { id: "opt_bao_tangyuan", label: "手包糯米汤圆！皮滑溜软糯，芝麻花生鲜肉都行", shortTag: "软糯汤圆派", strong: ["SH","JS","ZJ","AH","FJ","JX","HB","HN","GD","GX","HI","SC","CQ","GZ","YN","HK","MO","TW"], medium: ["QH","XZ"] }
      ]
    },
    {
      id: "q_qingming", category: "festival", categoryLabel: "过节画风",
      text: "清明小长假回老家，餐桌上应季出现的限定美食是？",
      options: [
        { id: "opt_qingtuan", label: "绿油油的青团、艾米果、清明粑，或者卷满料润饼", shortTag: "青团清明粑", strong: ["SH","JS","ZJ","AH","FJ","JX","GD","GX","HN","HB","SC","CQ","GZ","YN","TW","HK","MO","HI"], medium: ["SN"] },
        { id: "opt_egg_willow", label: "煮鸡蛋、冷面、馓子，或者其实没啥固定吃食", shortTag: "煮蛋寒食派", strong: ["BJ","TJ","HE","SX","NM","LN","JL","HL","SD","HA","SN","GS","QH","NX","XJ","XZ"], medium: ["AH"] }
      ]
    },
    {
      id: "q_wedding_banquet", category: "festival", categoryLabel: "过节画风",
      text: "回老家吃亲戚婚宴，哪类硬菜阵仗最让你印象深刻？",
      options: [
        { id: "opt_seafood_banquet", label: "帝王蟹、大龙虾、鲍鱼烤乳猪，海鲜硬菜直接排满", shortTag: "海鲜豪横宴", strong: ["FJ","GD","ZJ","HI","HK","MO","TW","SH","JS"], medium: ["SD","LN","GX"] },
        { id: "opt_nine_bowls", label: "热热闹闹九大碗、坝坝宴，扣肉粉蒸肉香迷糊了", shortTag: "九大碗坝坝宴", strong: ["SC","CQ","GZ","YN","HB","HN","JX","GX","SN"], medium: ["HA","AH"] },
        { id: "opt_north_banquet", label: "大肘子、四喜丸子、扒鸡或全羊席，流水席管饱", shortTag: "肘子流水席", strong: ["SD","HA","HE","BJ","TJ","SX","LN","JL","HL","NM","GS","NX","QH","XJ","AH"], medium: ["SN","JS"] }
      ]
    },
    {
      id: "q_school_trip", category: "memory", categoryLabel: "人间烟火",
      text: "小时候学校组织春秋游，大巴车最常把你们拉去哪？",
      options: [
        { id: "opt_ancient_garden", label: "古镇园林、湖畔湿地，或者满眼绿意的植物园", shortTag: "园林古镇游", strong: ["JS","ZJ","SH","AH","HB","JX","HN","FJ"], medium: ["GD","SC"] },
        { id: "opt_sea_island", label: "海边沙滩踏浪、海洋馆，或者热带植物园", shortTag: "海滩踏浪游", strong: ["HI","GD","FJ","SD","LN","HK","MO","TW","GX","ZJ"], medium: ["TJ","SH"] },
        { id: "opt_relic_mountain", label: "历史古迹、烈士陵园，或者吭哧吭哧爬山看塔", shortTag: "古迹爬山游", strong: ["BJ","SN","HA","SX","HE","SC","CQ","GZ","YN","SD","TJ","GS"], medium: ["HB","HN"] },
        { id: "opt_snow_grass", label: "辽阔草原、滑雪场、森林公园，甚至沙漠戈壁", shortTag: "草原雪场游", strong: ["HL","JL","LN","NM","XJ","QH","XZ","NX","GS"], medium: ["HE","YN"] }
      ]
    },
    {
      id: "q_newyear_eve_act", category: "festival", categoryLabel: "过节画风",
      text: "除夕吃完年夜饭，除了把春晚当背景音，全家最爱干嘛？",
      options: [
        { id: "opt_flower_market", label: "逛迎春花市“行花街”，顺手抱盆年桔桃花回家", shortTag: "行花街买桔", strong: ["GD","HK","MO","GX","HI","FJ"], medium: ["TW"] },
        { id: "opt_fireworks_snow", label: "顶着寒风在雪地放烟花，守岁啃冻梨等煮饺子", shortTag: "雪地烟花年", strong: ["HL","JL","LN","NM","HE","BJ","TJ","SD","HA","SX","SN","GS","NX","QH","XJ"], medium: ["AH"] },
        { id: "opt_mahjong_tea", label: "全家围炉打麻将，边烤火边剥橘子嗑瓜子聊天", shortTag: "围炉麻将年", strong: ["SC","CQ","GZ","YN","HN","HB","JX","ZJ","SH","JS","AH","TW"], medium: ["FJ","GX"] }
      ]
    },
    {
      id: "q_js_zj_food_pair", category: "food", categoryLabel: "干饭灵魂",
      text: "外地漂泊久了最想念家乡菜，哪组菜名直接戳中软肋？",
      options: [
        { id: "opt_js_dishes", label: "盐水鸭、鸭血粉丝、清蒸大闸蟹，再加碗锅盖面", shortTag: "盐水鸭蟹粉", strong: ["JS"], medium: ["AH","SH"] },
        { id: "opt_zj_dishes", label: "糖醋草鱼、梅干菜扣肉、猪油汤圆和糟鸡醉蟹", shortTag: "梅干菜醉蟹", strong: ["ZJ"], medium: ["SH"] },
        { id: "opt_sh_dishes", label: "爆汁生煎、排骨年糕、葱油拌面，春天炫腌笃鲜", shortTag: "排骨年糕派", strong: ["SH"], medium: ["JS","ZJ"] },
        { id: "opt_other_dishes", label: "听着都挺馋，但真不是我老家的主打菜系", shortTag: "其他菜系党", strong: ["BJ","TJ","HE","SX","NM","LN","JL","HL","FJ","JX","SD","HA","HB","HN","GD","GX","HI","CQ","SC","GZ","YN","XZ","SN","GS","QH","NX","XJ","HK","MO","TW"], medium: ["AH"] }
      ]
    },
    {
      id: "q_js_zj_snack", category: "food", categoryLabel: "干饭灵魂",
      text: "小时候上学路过早点铺，哪组味道藏着你的童年回忆？",
      options: [
        { id: "opt_js_snack", label: "蟹黄汤包、早茶烫干丝、梅花糕，或者香喷把子肉", shortTag: "汤包梅花糕", strong: ["JS"], medium: ["AH","SD"] },
        { id: "opt_zj_snack", label: "片儿川、葱包桧、桶炉梅干菜烧饼，或一碗麦虾", shortTag: "片儿川麦虾", strong: ["ZJ"], medium: ["SH"] },
        { id: "opt_sh_snack", label: "热乎粢饭团、大饼油条蘸酱油，配刚出炉鲜肉月饼", shortTag: "粢饭团油条", strong: ["SH"], medium: ["JS","ZJ"] },
        { id: "opt_other_snack", label: "都不太熟，我的童年早点不在这张菜单里", shortTag: "菜单外早点", strong: ["BJ","TJ","HE","SX","NM","LN","JL","HL","FJ","JX","SD","HA","HB","HN","GD","GX","HI","CQ","SC","GZ","YN","XZ","SN","GS","QH","NX","XJ","HK","MO","TW"], medium: ["AH"] }
      ]
    },
    {
      id: "q_js_zj_rail_view", category: "memory", categoryLabel: "人间烟火",
      text: "在省内坐高铁刷手机，抬头看窗外最常闪过什么风景？",
      options: [
        { id: "opt_flat_water", label: "一望无际的平原水网，全程几乎见不到一座大山", shortTag: "平原水网区", strong: ["JS","SH","TJ"], medium: ["HE","HA","SD","AH","HL"] },
        { id: "opt_tunnels_tea", label: "钻不完的隧道信号断断续续，满眼青山和茶园", shortTag: "隧道断网区", strong: ["ZJ","FJ","GZ","CQ","JX","YN"], medium: ["SC","HN","GX","GD","TW","AH"] },
        { id: "opt_plateau_gobi", label: "黄土高原、戈壁雪山，或者望不到边的辽阔草原", shortTag: "高原戈壁线", strong: ["SN","SX","GS","NX","QH","XJ","XZ","NM"], medium: ["HE"] },
        { id: "opt_fields_hills", label: "大片广袤农田黑土地，间或起伏着低缓丘陵", shortTag: "农田丘陵线", strong: ["LN","JL","HL","HA","SD","HB","HN","GD","GX","HI","SC","BJ","AH"], medium: ["HE"] }
      ]
    },
    {
      id: "q_js_zj_dialect_split", category: "dialect", categoryLabel: "嘴替暗号",
      text: "如果把你们全省各个城市的人拉进一个群聊方言，现场会？",
      options: [
        { id: "opt_river_split", label: "跨条江就像跨了省，南北方言完全各聊各的", shortTag: "跨江散装群", strong: ["JS","AH"], medium: ["HB","JX"] },
        { id: "opt_ten_miles", label: "十里不同音！隔壁县城一开口，我直接需要同声传译", shortTag: "十里不同音", strong: ["ZJ","FJ"], medium: ["GD","GX","HN","JX"] },
        { id: "opt_uniform_prov", label: "基本畅通无阻，口音虽有轻重但大家都能听懂", shortTag: "口音全省互通", strong: ["BJ","TJ","SH","CQ","HE","LN","JL","HL","NM","SD","HA","SC","GZ","YN","SN","GS","QH","NX","XJ","HK","MO","TW"], medium: ["SX","HI","HB","XZ"] }
      ]
    },

    // ============================================================
    // 3. 邻省区分题 (18 道 · 含 pairTargets 决胜加权)
    // ============================================================
    {
      id: "q_pair_sc_cq_terrain", category: "memory", categoryLabel: "人间烟火", pairTargets: ["SC","CQ"],
      text: "外地朋友来你老家逛街，最容易瞳孔地震的一幕是？",
      options: [
        { id: "opt_cq_slope", label: "以为自己在一楼，推开门脚下竟然是十楼", shortTag: "导航已辞职", strong: ["CQ"], medium: ["GZ","HK","MO"] },
        { id: "opt_sc_flat", label: "路平得像尺子画的，骑单车逛一天完全不累", shortTag: "平路单车党", strong: ["SC","BJ","TJ","SH","JS","HA","SD","HE","SN","AH","HL","JL","LN"], medium: ["HB","ZJ"] },
        { id: "opt_other_hill", label: "缓坡丘陵、海滨大道，或者辽阔高原小城", shortTag: "丘陵海滨派", strong: ["FJ","GD","GX","HI","ZJ","JX","HN","YN","GZ","XZ","QH","GS","NX","XJ","NM","SX","TW"], medium: ["SC"] }
      ]
    },
    {
      id: "q_pair_sc_cq_hotpot", category: "food", categoryLabel: "干饭灵魂", pairTargets: ["SC","CQ"],
      text: "约朋友吃红汤火锅，哪套配置才算没白来？",
      options: [
        { id: "opt_cq_jiugong", label: "必须老牛油九宫格！涮毛肚鸭肠再配碗冰汤圆", shortTag: "九宫格毛肚", strong: ["CQ"], medium: ["SC","GZ"] },
        { id: "opt_sc_chuanchuan", label: "清油牛油都爱，串串香、钵钵鸡和冒菜轮着炫", shortTag: "串串钵钵鸡", strong: ["SC"], medium: ["CQ","SN","YN"] },
        { id: "opt_non_red_pot", label: "平时更爱清汤、铜锅涮肉、椰子鸡或牛肉锅", shortTag: "清汤涮肉派", strong: ["BJ","TJ","HE","SX","NM","LN","JL","HL","SH","JS","ZJ","AH","FJ","JX","SD","HA","HB","HN","GD","GX","HI","GZ","YN","XZ","SN","GS","QH","NX","XJ","HK","MO","TW"] }
      ]
    },
    {
      id: "q_pair_gd_gx_shop", category: "food", categoryLabel: "干饭灵魂", pairTargets: ["GD","GX"],
      text: "下楼溜达两百米，抬头十步一撞的是哪种小店？",
      options: [
        { id: "opt_gd_shops", label: "肠粉店、烧腊档，拐角肯定还藏着糖水铺", shortTag: "肠粉糖水铺", strong: ["GD","HK","MO"], medium: ["HI","FJ"] },
        { id: "opt_gx_shops", label: "全是粉店！老友粉、酸笋粉、生榨粉换着嗦", shortTag: "万物皆可嗦", strong: ["GX"], medium: ["GD","YN","GZ"] },
        { id: "opt_other_shops", label: "街边大多是面馆、包子铺、煎饼摊或其他小馆", shortTag: "面馆包子铺", strong: ["BJ","TJ","HE","SX","NM","LN","JL","HL","SH","JS","ZJ","AH","FJ","JX","SD","HA","HB","HN","HI","CQ","SC","GZ","YN","XZ","SN","GS","QH","NX","XJ","TW"] }
      ]
    },
    {
      id: "q_pair_gd_gx_sour", category: "food", categoryLabel: "干饭灵魂", pairTargets: ["GD","GX"],
      text: "街头“酸嘢”和灵魂酸笋，在你老家的存在感有多强？",
      options: [
        { id: "opt_gx_suanye", label: "没它不行！万物皆可腌酸嘢，酸笋黄皮酱是命", shortTag: "酸嘢酸笋魂", strong: ["GX"], medium: ["YN","GZ","HI"] },
        { id: "opt_gd_ginger", label: "酸笋很少碰，姜葱蓉、豉油和白灼原味才是真爱", shortTag: "姜葱白灼党", strong: ["GD","HK","MO","FJ"], medium: ["HI","TW"] },
        { id: "opt_neither_sour", label: "纯路人，酸嘢和白灼姜葱平时都不怎么吃", shortTag: "酸嘢局外人", strong: ["BJ","TJ","HE","SX","NM","LN","JL","HL","SH","JS","ZJ","AH","JX","SD","HA","HB","HN","CQ","SC","GZ","YN","XZ","SN","GS","QH","NX","XJ"], medium: ["HI","TW"] }
      ]
    },
    {
      id: "q_pair_gd_fj_sauce", category: "food", categoryLabel: "干饭灵魂", pairTargets: ["GD","FJ"],
      text: "吃海鲜或拌碗热面时，你手边最常备的灵魂酱料？",
      options: [
        { id: "opt_fj_shacha", label: "沙茶酱、鱼露、红糟，或者拌面必加花生酱", shortTag: "沙茶花生酱", strong: ["FJ","TW"], medium: ["GD","ZJ"] },
        { id: "opt_gd_chuhou", label: "姜葱蓉、沙姜豉油，炖菜爱放陈皮柱侯酱", shortTag: "沙姜陈皮酱", strong: ["GD","HK","MO"], medium: ["GX","HI"] },
        { id: "opt_other_sauce", label: "辣椒、麻酱、醋、豆瓣酱或蒜泥更合胃口", shortTag: "辣酱麻酱派", strong: ["BJ","TJ","HE","SX","NM","LN","JL","HL","SH","JS","ZJ","AH","JX","SD","HA","HB","HN","GX","HI","CQ","SC","GZ","YN","XZ","SN","GS","QH","NX","XJ"] }
      ]
    },
    {
      id: "q_pair_bj_tj_breakfast", category: "food", categoryLabel: "干饭灵魂", pairTargets: ["BJ","TJ"],
      text: "早上七点钻进胡同或街角，哪组早点最让你上头？",
      options: [
        { id: "opt_tj_bf", label: "嘎巴菜、老豆腐、大饼卷一切，煎饼夹果篦儿", shortTag: "嘎巴菜大饼", strong: ["TJ"], medium: ["HE"] },
        { id: "opt_bj_bf", label: "豆汁儿配焦圈、炒肝包子，再来碗面茶糖油饼", shortTag: "豆汁炒肝派", strong: ["BJ"], medium: ["HE"] },
        { id: "opt_other_bf2", label: "听完一脸懵，都不是我老家的早点标配", shortTag: "其他早点派", strong: ["SX","NM","LN","JL","HL","SH","JS","ZJ","AH","FJ","JX","SD","HA","HB","HN","GD","GX","HI","CQ","SC","GZ","YN","XZ","SN","GS","QH","NX","XJ","HK","MO","TW"], medium: ["HE"] }
      ]
    },
    {
      id: "q_pair_bj_tj_talk", category: "dialect", categoryLabel: "嘴替暗号", pairTargets: ["BJ","TJ"],
      text: "在楼下菜市场买菜，摊主怎么一开口你就秒认自己人？",
      options: [
        { id: "opt_tj_talk", label: "不管男女先喊一声“姐姐”，聊天自带捧哏包袱", shortTag: "万物皆姐姐", strong: ["TJ"], medium: ["HE"] },
        { id: "opt_bj_talk", label: "开口“您吃了吗”“倍儿局气”，吞音儿化音极重", shortTag: "倍儿局气派", strong: ["BJ"], medium: ["HE"] },
        { id: "opt_other_talk", label: "都不是，我们那菜市场不是这套语言系统", shortTag: "本地独门方言", strong: ["SX","NM","LN","JL","HL","SH","JS","ZJ","AH","FJ","JX","SD","HA","HB","HN","GD","GX","HI","CQ","SC","GZ","YN","XZ","SN","GS","QH","NX","XJ","HK","MO","TW"], medium: ["HE"] }
      ]
    },
    {
      id: "q_pair_he_sd_food", category: "food", categoryLabel: "干饭灵魂", pairTargets: ["HE","SD"],
      text: "回老家解馋，哪组街头小吃走两步就能买到？",
      options: [
        { id: "opt_sd_food", label: "肥而不腻把子肉、大葱蘸酱，夏天蛤蜊配扎啤", shortTag: "把子肉扎啤", strong: ["SD"], medium: ["JS","AH"] },
        { id: "opt_he_food", label: "酥脆驴肉火烧、缸炉烧饼、焖子或牛肉板面", shortTag: "驴火缸炉饼", strong: ["HE"], medium: ["TJ","BJ"] },
        { id: "opt_other_hesd", label: "都不算常见，平时很少在家门口见到这些", shortTag: "其他街头味", strong: ["SX","NM","LN","JL","HL","SH","JS","ZJ","AH","FJ","JX","HA","HB","HN","GD","GX","HI","CQ","SC","GZ","YN","XZ","SN","GS","QH","NX","XJ","HK","MO","TW"] }
      ]
    },
    {
      id: "q_pair_ha_sd_soup", category: "food", categoryLabel: "干饭灵魂", pairTargets: ["HA","SD"],
      text: "大清早喝口热乎汤暖胃，哪碗最让你觉得踏实？",
      options: [
        { id: "opt_ha_hulatang", label: "胡椒香浓到上头的胡辣汤，必须配油馍头水煎包", shortTag: "胡辣汤配馍", strong: ["HA"], medium: ["SN","AH","SD"] },
        { id: "opt_sd_tianmo", label: "咸香甜沫、糁汤或老豆腐，配大油条卷煎饼", shortTag: "甜沫糁汤派", strong: ["SD"], medium: ["HE","JS"] },
        { id: "opt_other_morn", label: "平时早上还是豆浆、白粥、早茶或咖啡为主", shortTag: "豆浆咖啡党", strong: ["BJ","TJ","HE","SX","NM","LN","JL","HL","SH","JS","ZJ","AH","FJ","JX","HB","HN","GD","GX","HI","CQ","SC","GZ","YN","XZ","SN","GS","QH","NX","XJ","HK","MO","TW"] }
      ]
    },
    {
      id: "q_pair_sx_sn_noodle", category: "food", categoryLabel: "干饭灵魂", pairTargets: ["SX","SN"],
      text: "碳水脑袋进了老家面馆，哪套组合能直接封神？",
      options: [
        { id: "opt_sx_noodle", label: "刀削面、剔尖、莜面栲栳栳，不开醋瓶不算吃面", shortTag: "刀削莜面王", strong: ["SX"], medium: ["NM","HE"] },
        { id: "opt_sn_noodle", label: "宽如裤带的油泼扯面、臊子面，再啃个腊汁肉夹馍", shortTag: "油泼扯面魂", strong: ["SN"], medium: ["GS","NX","HA"] },
        { id: "opt_other_noodle2", label: "很少这么吃，平时还是米饭、米粉或其他面为主", shortTag: "非重度面党", strong: ["BJ","TJ","HE","NM","LN","JL","HL","SH","JS","ZJ","AH","FJ","JX","SD","HA","HB","HN","GD","GX","HI","CQ","SC","GZ","YN","XZ","GS","QH","NX","XJ","HK","MO","TW"] }
      ]
    },
    {
      id: "q_pair_hn_hb_bf", category: "food", categoryLabel: "干饭灵魂", pairTargets: ["HN","HB"],
      text: "清晨街边烟火气最旺的早点摊，大家都在排队买啥？",
      options: [
        { id: "opt_hb_guozhao", label: "热干面、三鲜豆皮、糊汤粉，再来个面窝配蛋酒", shortTag: "豆皮面窝局", strong: ["HB"], medium: ["HA","JX"] },
        { id: "opt_hn_mifen", label: "圆粉扁粉盖现炒码子，剁椒酸豆角自己随便加", shortTag: "码子米粉魂", strong: ["HN"], medium: ["JX","GX","GZ"] },
        { id: "opt_other_hnhb", label: "大多是包子油条、肠粉、煎饼或普通粥粉面", shortTag: "常规早点摊", strong: ["BJ","TJ","HE","SX","NM","LN","JL","HL","SH","JS","ZJ","AH","FJ","JX","SD","HA","GD","GX","HI","CQ","SC","GZ","YN","XZ","SN","GS","QH","NX","XJ","HK","MO","TW"] }
      ]
    },
    {
      id: "q_pair_hn_hb_dish", category: "food", categoryLabel: "干饭灵魂", pairTargets: ["HN","HB"],
      text: "家里难得来贵客，端上桌绝对撑场面的硬菜是？",
      options: [
        { id: "opt_hn_dishes", label: "辣椒炒肉、擂辣椒皮蛋、剁椒鱼头，配紫苏黄瓜", shortTag: "辣椒炒肉王", strong: ["HN"], medium: ["JX","GZ"] },
        { id: "opt_hb_dishes", label: "拉丝粉藕排骨汤、清炒红菜薹，夏天油焖大虾", shortTag: "排骨藕汤魂", strong: ["HB"], medium: ["AH","JX"] },
        { id: "opt_other_hnhb2", label: "都不是，我们家招待客人另有招牌硬菜", shortTag: "其他招牌菜", strong: ["BJ","TJ","HE","SX","NM","LN","JL","HL","SH","JS","ZJ","AH","FJ","JX","SD","HA","GD","GX","HI","CQ","SC","GZ","YN","XZ","SN","GS","QH","NX","XJ","HK","MO","TW"] }
      ]
    },
    {
      id: "q_pair_hn_jx_powder", category: "food", categoryLabel: "干饭灵魂", pairTargets: ["HN","JX"],
      text: "早上嗦一碗米粉，哪种神仙搭档刻进了你的味蕾？",
      options: [
        { id: "opt_jx_waguan", label: "拌得油亮喷香的干拌粉，必配一盅炭煨瓦罐汤", shortTag: "拌粉瓦罐汤", strong: ["JX"], medium: ["FJ","AH"] },
        { id: "opt_hn_soup_powder", label: "汤粉或炒粉盖现炒肉码子，紫苏和剁椒不能少", shortTag: "现炒码子粉", strong: ["HN"], medium: ["GX","GZ","HB"] },
        { id: "opt_other_hnjx", label: "平时不太这么搭着吃粉，纯属路过", shortTag: "不常这么嗦", strong: ["BJ","TJ","HE","SX","NM","LN","JL","HL","SH","JS","ZJ","AH","FJ","SD","HA","HB","GD","GX","HI","CQ","SC","GZ","YN","XZ","SN","GS","QH","NX","XJ","HK","MO","TW"] }
      ]
    },
    {
      id: "q_pair_yn_gz_food", category: "food", categoryLabel: "干饭灵魂", pairTargets: ["YN","GZ"],
      text: "一提起从小吃到大的家乡味，哪组直接让你口水决堤？",
      options: [
        { id: "opt_gz_food", label: "红白酸汤煮鱼、丝娃娃、洋芋粑，晚上再来顿烙锅", shortTag: "酸汤烙锅魂", strong: ["GZ"], medium: ["CQ","SC","HN"] },
        { id: "opt_yn_food", label: "米线饵丝、现烤鲜花饼、舂鸡脚，雨季炫野生菌", shortTag: "菌子鲜花饼", strong: ["YN"], medium: ["SC","GX"] },
        { id: "opt_other_yngz", label: "听着都挺馋，但真不是我从小吃到大的款", shortTag: "云端种草派", strong: ["BJ","TJ","HE","SX","NM","LN","JL","HL","SH","JS","ZJ","AH","FJ","JX","SD","HA","HB","HN","GD","GX","HI","CQ","SC","XZ","SN","GS","QH","NX","XJ","HK","MO","TW"] }
      ]
    },
    {
      id: "q_pair_ln_hl_winter", category: "climate", categoryLabel: "体感暴击", pairTargets: ["LN","JL","HL"],
      text: "冬天逛老家街头，哪种魔幻日常让你觉得稀松平常？",
      options: [
        { id: "opt_ln_coast", label: "靠海没那么冻人，烤鸡架、炒蚬子和海肠倒常见", shortTag: "鸡架海鲜派", strong: ["LN"], medium: ["SD","TJ"] },
        { id: "opt_hl_jl_cold", label: "动辄零下二三十度，雪糕直接装纸箱摆大街卖", shortTag: "大街卖雪糕", strong: ["HL","JL"], medium: ["NM","LN","XJ"] },
        { id: "opt_other_cold", label: "冬天没冷到这份上，街上也不卖这些", shortTag: "非极寒地区", strong: ["BJ","TJ","HE","SX","SH","JS","ZJ","AH","FJ","JX","SD","HA","HB","HN","GD","GX","HI","CQ","SC","GZ","YN","XZ","SN","GS","QH","NX","HK","MO","TW"], medium: ["NM","XJ"] }
      ]
    },
    {
      id: "q_pair_gs_xj_food", category: "food", categoryLabel: "干饭灵魂", pairTargets: ["GS","XJ"],
      text: "牛羊肉配上扎实主食，哪套神仙吃法最像老家日常？",
      options: [
        { id: "opt_gs_beef", label: "一清二白三红四绿牛肉面、浆水面，配杯甜醅子", shortTag: "牛肉面甜醅", strong: ["GS"], medium: ["QH","NX","SN"] },
        { id: "opt_xj_rice", label: "大盘鸡拌宽皮带面、油亮手抓饭，再来个烤包子", shortTag: "抓饭皮带面", strong: ["XJ"], medium: ["GS","QH"] },
        { id: "opt_other_gsxj", label: "平时很少吃这两套组合，偶尔去馆子尝个鲜", shortTag: "下馆子尝鲜", strong: ["BJ","TJ","HE","SX","NM","LN","JL","HL","SH","JS","ZJ","AH","FJ","JX","SD","HA","HB","HN","GD","GX","HI","CQ","SC","GZ","YN","XZ","SN","NX","HK","MO","TW"], medium: ["QH"] }
      ]
    },
    {
      id: "q_pair_ah_js_food", category: "food", categoryLabel: "干饭灵魂", pairTargets: ["AH","JS"],
      text: "翻开老家饭店菜单，哪组当家菜你闭着眼都能点？",
      options: [
        { id: "opt_ah_dishes", label: "臭鳜鱼、毛豆腐、牛肉板面，再来锅老母鸡汤", shortTag: "臭鳜鱼板面", strong: ["AH"], medium: ["JX","ZJ"] },
        { id: "opt_js_dishes2", label: "盐水鸭、锅盖面、清蒸大闸蟹，配个软糯狮子头", shortTag: "盐水鸭蟹粉", strong: ["JS"], medium: ["SH","AH"] },
        { id: "opt_other_ahjs", label: "都不是我老家菜单上的当家主角", shortTag: "其他当家菜", strong: ["BJ","TJ","HE","SX","NM","LN","JL","HL","SH","ZJ","FJ","JX","SD","HA","HB","HN","GD","GX","HI","CQ","SC","GZ","YN","XZ","SN","GS","QH","NX","XJ","HK","MO","TW"] }
      ]
    },
    {
      id: "q_pair_sh_jszj_taste", category: "food", categoryLabel: "干饭灵魂", pairTargets: ["SH","JS","ZJ"],
      text: "家里开火做顿拿手好菜，哪种“精致老味道”最熟悉？",
      options: [
        { id: "opt_sh_home", label: "罗宋汤配炸猪排蘸辣酱油，红烧肉讲究浓油赤酱", shortTag: "炸猪排辣酱油", strong: ["SH"], medium: ["JS","ZJ"] },
        { id: "opt_jszj_home", label: "清炒时蔬河鲜、清蒸鱼虾，或者炖老鸭烧梅干菜", shortTag: "清蒸河鲜派", strong: ["JS","ZJ"], medium: ["SH","AH","FJ"] },
        { id: "opt_other_sh", label: "家里极少做这两种口味，画风差挺远", shortTag: "其他家常口", strong: ["BJ","TJ","HE","SX","NM","LN","JL","HL","AH","FJ","JX","SD","HA","HB","HN","GD","GX","HI","CQ","SC","GZ","YN","XZ","SN","GS","QH","NX","XJ","HK","MO","TW"] }
      ]
    },

    // ============================================================
    // 4. 间接生活线索与细分题 (10 道)
    // ============================================================
    {
      id: "q_stealth_street_tree", category: "climate", categoryLabel: "体感暴击",
      text: "走在老家大马路上，抬头遮太阳的通常是哪种树？",
      options: [
        { id: "opt_palm_banyan", label: "椰子树、棕榈树，或者垂满胡须的大榕树", shortTag: "榕树椰林派", strong: ["HI","GD","GX","FJ","TW","HK","MO"], medium: ["YN"] },
        { id: "opt_camphor_plane", label: "香樟树、法桐，到了秋天满街桂花香", shortTag: "香樟桂花路", strong: ["SH","JS","ZJ","AH","HB","HN","JX","SC","CQ","GZ","YN"], medium: ["FJ","GD","SN"] },
        { id: "opt_poplar_willow", label: "笔直白杨、垂柳、国槐，或者成片白桦", shortTag: "杨柳白桦路", strong: ["BJ","TJ","HE","SD","HA","SX","SN","LN","JL","HL","NM","GS","NX","QH","XJ","XZ"], medium: ["AH","JS"] }
      ]
    },
    {
      id: "q_stealth_roof", category: "memory", categoryLabel: "人间烟火",
      text: "回乡下亲戚家，老房子的屋顶最像哪种模样？",
      options: [
        { id: "opt_flat_grain", label: "大平顶！夏天能上去晒粮，晚上还能乘凉", shortTag: "平顶晒粮屋", strong: ["BJ","TJ","HE","SD","HA","SX","SN","GS","NX","XJ","NM","QH","XZ"], medium: ["AH"] },
        { id: "opt_white_tile", label: "青瓦白墙人字坡，有些还带着高高马头墙", shortTag: "青瓦白墙坡", strong: ["ZJ","AH","JS","JX","SH","HB","HN","SC","CQ","GZ","YN"], medium: ["FJ"] },
        { id: "opt_red_roof_arcade", label: "红瓦尖顶、彩钢斜顶，或者街边骑楼顶", shortTag: "红瓦骑楼顶", strong: ["GD","GX","FJ","HI","TW","HK","MO","LN","JL","HL"], medium: ["SD","ZJ"] }
      ]
    },
    {
      id: "q_stealth_cold_word", category: "dialect", categoryLabel: "嘴替暗号",
      text: "寒潮一到冻得灵魂出窍，你们那最地道的喊冷方式是？",
      options: [
        { id: "opt_gaga_cold", label: "“嘎嘎冷”“贼冷”，冷到恨不得原地冬眠", shortTag: "嘎嘎贼冷派", strong: ["HL","JL","LN","NM","HE","SD","HA"], medium: ["BJ","TJ"] },
        { id: "opt_baizi_cold", label: "“冷得打摆子”，那种阴冷直接往骨头缝里钻", shortTag: "冷得打摆子", strong: ["SC","CQ","GZ","YN","HB","HN","JX","AH","JS","ZJ","SH"], medium: ["SN"] },
        { id: "opt_dong_zhen", label: "“好冻啊！”风一吹整个人原地“冻到震”", shortTag: "冻到震本震", strong: ["GD","HK","MO","GX","FJ","TW","HI"], medium: ["JX"] },
        { id: "opt_dry_cold", label: "“冷得直哆嗦”，干冷北风像拿小刀刮脸", shortTag: "干冷刮脸风", strong: ["BJ","TJ","SX","SN","GS","QH","NX","XJ","XZ"], medium: ["HE","NM"] }
      ]
    },
    {
      id: "q_stealth_dirty_word", category: "dialect", categoryLabel: "嘴替暗号",
      text: "小时候把新衣服弄脏了，大人吐槽你最爱用哪个词？",
      options: [
        { id: "opt_maitai", label: "“埋汰”或“造得慌”，听完立马想躲", shortTag: "埋汰造得慌", strong: ["LN","JL","HL","NM"], medium: ["HE","TJ","BJ"] },
        { id: "opt_wocuo", label: "“邋遢”、“龌龊”或者嫌弃你说“腌臜”", shortTag: "邋遢龌龊派", strong: ["SH","JS","ZJ","AH","JX","FJ","TW","GD","HK","MO"], medium: ["HB","HN"] },
        { id: "opt_zangxixi", label: "“脏兮兮”、“灰扑扑”，偶尔也说“埋汰”", shortTag: "脏兮兮灰扑扑", strong: ["BJ","TJ","HE","SD","HA","SX","SN","GS","NX","XJ","QH","XZ"], medium: ["NM"] },
        { id: "opt_quhei", label: "“脏得很”、“黢黑”，或者“邋里邋遢”", shortTag: "黢黑脏得很", strong: ["SC","CQ","GZ","YN","HB","HN","GX","HI"], medium: ["JX","SN"] }
      ]
    },
    {
      id: "q_pair_jl_hl_ln_food", category: "food", categoryLabel: "干饭灵魂", pairTargets: ["JL","HL","LN"],
      text: "去老家街头觅食，哪组地道解馋小吃一眼认出？",
      options: [
        { id: "opt_jl_food", label: "雪衣豆沙、焦香煎粉，现压冷面配辣白菜", shortTag: "雪衣豆沙粉", strong: ["JL"], medium: ["HL","LN"] },
        { id: "opt_hl_food", label: "蒜香红肠、奶香老冰棍，还有硬核杀猪菜", shortTag: "红肠老冰棍", strong: ["HL"], medium: ["JL","NM"] },
        { id: "opt_ln_food", label: "熏拌烤鸡架、老式焖子，还有炒蚬子海肠", shortTag: "烤鸡架蚬子", strong: ["LN"], medium: ["SD","TJ"] }
      ]
    },
    {
      id: "q_pair_jl_hl_ln_geo", category: "climate", categoryLabel: "体感暴击", pairTargets: ["JL","HL","LN"],
      text: "冬天发朋友圈炫耀家乡，哪张照片最像你的相册？",
      options: [
        { id: "opt_jl_rime", label: "满树挂满雾凇像仙境，滑完雪还能泡林海温泉", shortTag: "雾凇温泉派", strong: ["JL"], medium: ["HL"] },
        { id: "opt_hl_ice", label: "巨型彩灯冰雕城堡，零下三十度玩泼水成冰", shortTag: "泼水成冰王", strong: ["HL"], medium: ["NM","JL"] },
        { id: "opt_ln_port", label: "冬天也不封冻的海港，吹着海风逛老城丘陵", shortTag: "不冻海港城", strong: ["LN"], medium: ["SD","TJ","HE"] }
      ]
    },
    {
      id: "q_pair_hi_gd_life", category: "food", categoryLabel: "干饭灵魂", pairTargets: ["HI","GD","GX"],
      text: "下午三四点嘴馋了，下楼钻进街边小店你会点？",
      options: [
        { id: "opt_hi_tea", label: "一碗冰爽清补凉、老爸茶，配斑斓糕椰子饭", shortTag: "清补凉老爸茶", strong: ["HI"], medium: ["GD","GX"] },
        { id: "opt_gd_tea", label: "双皮奶、云吞面，顺路去凉茶铺干一杯下火", shortTag: "双皮奶凉茶", strong: ["GD","HK","MO"], medium: ["GX"] },
        { id: "opt_gx_tea", label: "街边酸嘢水果摊、老友粉，或者来碗油茶", shortTag: "酸嘢老友粉", strong: ["GX"], medium: ["GD","HI"] }
      ]
    },
    {
      id: "q_pair_mo_hk_life", category: "food", categoryLabel: "干饭灵魂", pairTargets: ["MO","HK","GD"],
      text: "路过街角烘焙店或茶档，哪套高热量组合能把你香晕？",
      options: [
        { id: "opt_mo_tart", label: "现烤猪扒包配焦糖蛋挞，顺手拎盒杏仁饼木糠", shortTag: "猪扒包蛋挞", strong: ["MO"], medium: ["HK","GD"] },
        { id: "opt_hk_bun", label: "丝袜奶茶配冰火菠萝油，再来份鸡蛋仔咖喱鱼蛋", shortTag: "菠萝油奶茶", strong: ["HK"], medium: ["MO","GD"] },
        { id: "opt_gd_dimsum", label: "滑溜拉肠粉、艇仔粥，饭后来碗姜撞奶才圆润", shortTag: "肠粉姜撞奶", strong: ["GD"], medium: ["HK","MO","GX"] }
      ]
    },
    {
      id: "q_pair_nx_qh_gs_food", category: "food", categoryLabel: "干饭灵魂", pairTargets: ["NX","QH","GS"],
      text: "外地朋友让你推荐本地必吃，你张口就报哪组王炸？",
      options: [
        { id: "opt_nx_food", label: "手抓滩羊肉、八宝盖碗茶，再来顿辣糊糊", shortTag: "滩羊辣糊糊", strong: ["NX"], medium: ["GS","NM"] },
        { id: "opt_qh_food", label: "厚奶皮老酸奶、酿皮，配牦牛肉干羊杂汤", shortTag: "老酸奶酿皮", strong: ["QH"], medium: ["XZ","GS"] },
        { id: "opt_gs_food", label: "清汤牛肉面、酸爽浆水面，配碗灰豆子搅团", shortTag: "浆水面灰豆", strong: ["GS"], medium: ["NX","QH","SN"] }
      ]
    },
    {
      id: "q_pair_js_ah_vibe", category: "food", categoryLabel: "干饭灵魂", pairTargets: ["JS","AH"],
      text: "从早点吃到晚饭硬菜，哪组老家味道让你念念不忘？",
      options: [
        { id: "opt_js_early", label: "锅盖面、蟹黄汤包、早茶烫干丝，偏爱甜鲜口", shortTag: "汤包烫干丝", strong: ["JS"], medium: ["SH"] },
        { id: "opt_ah_early", label: "闻着臭吃着香的臭鳜鱼、毛豆腐，配碗格拉条", shortTag: "臭鳜鱼毛豆腐", strong: ["AH"], medium: ["JX","HA"] }
      ]
    },

    // ============================================================
    // 5. 小红书原生高区分度非美食题 (18 道 · q_xhs_*)
    // ============================================================
    {
      id: "q_xhs_stranger_call", category: "habit", categoryLabel: "出厂设置",
      text: "在街上想喊陌生店员或服务员，你最顺口蹦出来的是？",
      options: [
        { id: "opt_call_liang", label: "“靓女/靓仔”！哪怕对方六十岁照样喊靓女", shortTag: "喊靓女靓仔", strong: ["GD","HK","MO","GX","HI"], medium: ["FJ"] },
        { id: "opt_call_laoshi", label: "张口叫“老师”，不管买菜剪头全都能尊称一句", shortTag: "万物皆老师", strong: ["CQ","SC","SD","SH"], medium: ["GZ","YN","TJ"] },
        { id: "opt_call_jiejie", label: "见女生先喊“姐姐”或“姐”，自带亲切拉近距离", shortTag: "见面先叫姐", strong: ["TJ","BJ","HE","LN","JL","HL","NM","HA","SX","SN"], medium: ["SD","GS"] },
        { id: "opt_call_laoban", label: "稳妥喊“老板、师傅或帅哥美女”，主打绝不出错", shortTag: "老板师傅派", strong: ["JS","ZJ","AH","FJ","JX","HB","HN","GZ","YN","TW","GS","QH","NX","XJ","XZ"], medium: ["SH","BJ","SC"] }
      ]
    },
    {
      id: "q_xhs_sweet_praise", category: "habit", categoryLabel: "出厂设置",
      text: "在老家吃一块甜品或蛋糕，最高级别的夸奖是？",
      options: [
        { id: "opt_not_sweet", label: "“哇，这个不太甜！”——在这里属于天花板好评", shortTag: "不太甜好评", strong: ["GD","HK","MO","FJ","TW","SH","ZJ","JS","HI","GX"], medium: ["JX","AH","HN"] },
        { id: "opt_real_sweet", label: "甜品不甜吃个寂寞？奶香浓郁甜到心里才过瘾", shortTag: "甜到心里派", strong: ["BJ","TJ","HE","SX","NM","LN","JL","HL","SD","HA","SN","GS","QH","NX","XJ","XZ"], medium: ["SC","CQ","HB"] },
        { id: "opt_prefer_savory", label: "对甜品兴趣不大，不如来点咸香麻辣的解馋实在", shortTag: "咸辣更解馋", strong: ["SC","CQ","GZ","YN","HN","HB","JX"], medium: ["GX","SN","AH"] }
      ]
    },
    {
      id: "q_xhs_distance_feel", category: "habit", categoryLabel: "出厂设置",
      text: "本地朋友说“不远，走两步就到了”，实际大概率要走？",
      options: [
        { id: "opt_walk_close", label: "真就两三百米！超过一公里我都想扫车或打车", shortTag: "一公里打车", strong: ["SH","ZJ","JS","GD","HK","MO","FJ","TW","HI","GX"], medium: ["AH","JX","HN","HB"] },
        { id: "opt_walk_huge", label: "两三公里起步，出门动辄半小时路程才叫近", shortTag: "起步两公里", strong: ["BJ","TJ","NM","XJ","XZ","QH","GS","NX","HL","JL","LN","HE","SD","HA","SX","SN"], medium: ["SC"] },
        { id: "opt_walk_vertical", label: "直线两百米，但爬坡上坎绕弯路得走二十分钟", shortTag: "直线两百米", strong: ["CQ","GZ","YN","SC"], medium: ["HK","MO","FJ","GX","HN"] }
      ]
    },
    {
      id: "q_xhs_home_pajamas", category: "habit", categoryLabel: "出厂设置",
      text: "冬天在家窝沙发追剧，你的“居家皮肤”标配是？",
      options: [
        { id: "opt_cotton_pj", label: "夹棉“省服”焊身上，下楼取快递买菜都穿它", shortTag: "冬季省服党", strong: ["HN","HB","JX","AH","JS","ZJ","SH","SC","CQ","GZ","HA"], medium: ["FJ","GX","SN"] },
        { id: "opt_short_sleeve_home", label: "薄睡衣甚至纯棉短袖，暖气足得像在屋里过夏天", shortTag: "屋里过夏天", strong: ["BJ","TJ","HE","SX","NM","LN","JL","HL","SD","SN","GS","QH","NX","XJ"], medium: ["XZ"] },
        { id: "opt_thin_long_home", label: "普通长袖卫衣睡衣，冬天很少穿到厚棉睡衣", shortTag: "卫衣过冬派", strong: ["GD","GX","HI","FJ","HK","MO","TW","YN"], medium: ["GZ"] }
      ]
    },
    {
      id: "q_xhs_guest_fruit", category: "habit", categoryLabel: "出厂设置",
      text: "去老家亲戚朋友家串门，临走前对方最常怎么留客？",
      options: [
        { id: "opt_stay_eat", label: "疯狂塞特产和瓜果，恨不得把冰箱半壁江山打包", shortTag: "打包塞满车", strong: ["SD","HA","HE","LN","JL","HL","NM","SX","SN","GS","NX","XJ","AH","JS"], medium: ["BJ","TJ","SC","HB"] },
        { id: "opt_stay_tea", label: "拉你坐下再泡两轮茶、切盘水果，慢慢聊不急着走", shortTag: "再喝两泡茶", strong: ["GD","FJ","TW","HK","MO","GX","HI","ZJ","YN"], medium: ["JX","HN","SC"] },
        { id: "opt_polite_send", label: "客气寒暄送出电梯口，讲究体面舒坦不硬劝留饭", shortTag: "体面边界感", strong: ["SH","BJ","TJ","HK","MO","JS","ZJ"], medium: ["GD","CQ"] }
      ]
    },
    {
      id: "q_xhs_tea_coffee", category: "habit", categoryLabel: "出厂设置",
      text: "周末下午约搭子坐着发呆，老家街头最容易钻进？",
      options: [
        { id: "opt_street_teahouse", label: "街边露天竹椅茶馆，点杯茶嗑瓜子能坐一下午", shortTag: "竹椅老茶馆", strong: ["SC","CQ","GZ","YN","HB","HN"], medium: ["SN","ZJ"] },
        { id: "opt_cafe_bistro", label: "满街独立咖啡馆或甜品店，走十步一家不重样", shortTag: "满街咖啡馆", strong: ["SH","ZJ","JS","BJ","GD","HK","MO","TW","FJ"], medium: ["SC","CQ","TJ"] },
        { id: "opt_milk_tea_bbq", label: "商场奶茶店、洗浴汗蒸馆，或者直接找馆子干饭", shortTag: "汗蒸干饭局", strong: ["LN","JL","HL","NM","HE","SD","HA","SX","SN","GS","NX","QH","XJ","XZ","AH","JX","GX","HI"], medium: ["TJ","BJ"] }
      ]
    },
    {
      id: "q_xhs_school_uniform", category: "memory", categoryLabel: "人间烟火",
      text: "回忆中学时期的校服，哪套配色最像你的青春记忆？",
      options: [
        { id: "opt_uniform_blue_white", label: "经典宽大蓝白运动服，不管男女穿上都像塑料袋", shortTag: "蓝白运动服", strong: ["BJ","TJ","HE","SD","HA","SX","SN","LN","JL","HL","NM","GS","NX","QH","XJ","SH","JS","ZJ","AH","HB","HN","JX","SC","CQ","GZ","YN"], medium: ["FJ","GX"] },
        { id: "opt_uniform_sz_fresh", label: "蓝白或青白清爽短袖配运动裤，毕业了还想留着穿", shortTag: "清爽网红服", strong: ["GD","HI","GX","FJ"], medium: ["ZJ","JS"] },
        { id: "opt_uniform_shirt", label: "白衬衫配百褶裙或西装裤，带点学院风制服感", shortTag: "学院制服风", strong: ["HK","MO","TW"], medium: ["SH","GD","FJ"] }
      ]
    },
    {
      id: "q_xhs_midnight_delivery", category: "memory", categoryLabel: "人间烟火",
      text: "晚上十一点饿得翻外卖，老家夜宵榜霸屏的是？",
      options: [
        { id: "opt_night_congee", label: "砂锅粥、炒粉牛河、糖水，配滋滋冒油烤生蚝", shortTag: "砂锅粥夜宵", strong: ["GD","HK","MO","GX","HI","FJ","TW"], medium: ["ZJ"] },
        { id: "opt_night_crayfish", label: "麻辣小龙虾、烧烤拌粉、卤味鸭货，冰啤绝杀", shortTag: "龙虾鸭货局", strong: ["HB","HN","JX","JS","AH","ZJ","SH","SC","CQ","GZ","YN"], medium: ["HA","SD"] },
        { id: "opt_night_skewer", label: "大串羊肉烤腰子、烤冷面炸串，或来碗热砂锅面", shortTag: "大串烤冷面", strong: ["BJ","TJ","HE","SX","NM","LN","JL","HL","SD","HA","SN","GS","QH","NX","XJ","XZ"], medium: ["AH","JS"] }
      ]
    },
    {
      id: "q_xhs_home_milk", category: "memory", categoryLabel: "人间烟火",
      text: "从小喝到大的本地奶，你最怀念的是哪种口感？",
      options: [
        { id: "opt_milk_bag", label: "玻璃瓶或袋装鲜奶，每天清早塞进家门口奶箱", shortTag: "门口鲜奶箱", strong: ["SH","JS","ZJ","BJ","TJ","GD","HK","MO","TW","FJ","SC","CQ","HB","SD","LN"], medium: ["HA","HE","AH"] },
        { id: "opt_milk_thick", label: "奶皮厚得像盖被子的瓷罐老酸奶，或醇厚牧场奶", shortTag: "厚奶皮酸奶", strong: ["NM","XJ","QH","XZ","GS","NX","SX","SN"], medium: ["YN","BJ","HL","JL"] },
        { id: "opt_milk_sweet", label: "甜香丝滑的水牛奶、鲜榨椰奶或童年核桃奶", shortTag: "水牛奶椰奶", strong: ["GX","GD","HI","YN","GZ","HN","JX","FJ"], medium: ["SC","CQ","TW"] }
      ]
    },
    {
      id: "q_xhs_weekend_escape", category: "memory", categoryLabel: "人间烟火",
      text: "周末不想宅家想短途散心，老家年轻人最常往哪跑？",
      options: [
        { id: "opt_escape_sea", label: "开车去海边吹风看日落，顺手找个排档炫海鲜", shortTag: "周末看海派", strong: ["HI","FJ","GD","ZJ","SD","LN","HK","MO","TW","GX"], medium: ["SH","TJ","JS"] },
        { id: "opt_escape_watertown", label: "逛水乡古镇、爬青翠小山喝茶，或环湖骑行露营", shortTag: "古镇环湖派", strong: ["JS","ZJ","SH","AH","HB","HN","JX","SC","CQ","GZ","YN"], medium: ["FJ","GD","SN"] },
        { id: "opt_escape_prairie", label: "冲向大草原、滑雪场、大漠戈壁，或山谷农家乐", shortTag: "草原雪场派", strong: ["NM","XJ","QH","XZ","GS","NX","HL","JL","LN","SX","SN","HE","BJ","TJ","HA"], medium: ["SD","YN"] }
      ]
    },
    {
      id: "q_xhs_city_vibe", category: "memory", categoryLabel: "人间烟火",
      text: "外地人聊起你老家的生活节奏，最戳你的一句评价是？",
      options: [
        { id: "opt_vibe_chill", label: "松弛感拉满！天大的事不如先喝杯茶吃顿好的", shortTag: "松弛感拉满", strong: ["SC","CQ","YN","GZ","HI","GX","TJ","XZ"], medium: ["GD","FJ","TW"] },
        { id: "opt_vibe_fast", label: "效率拉满、搞钱氛围浓，走路速度比别处快半拍", shortTag: "搞钱效率王", strong: ["SH","BJ","GD","HK","MO","ZJ","JS"], medium: ["TJ","FJ","TW"] },
        { id: "opt_vibe_warm", label: "人情味爆棚！街坊邻居自来熟，唠两句像认识十年", shortTag: "人情自来熟", strong: ["LN","JL","HL","NM","SD","HA","HE","SX","SN","GS","NX","QH","XJ","HB","HN","AH","JX"], medium: ["BJ","TJ","CQ"] }
      ]
    },
    {
      id: "q_xhs_angry_tone", category: "dialect", categoryLabel: "嘴替暗号",
      text: "被气到了想吐槽两句，老家话里又凶又好笑的词是？",
      options: [
        { id: "opt_angry_sw", label: "“瓜娃子”“哈麻批”或“宝器”，骂完居然有点可爱", shortTag: "瓜娃子宝器", strong: ["SC","CQ","GZ","YN"], medium: ["SN","HB"] },
        { id: "opt_angry_db", label: "“虎吧你”“埋汰玩意”或“啥玩意儿”，气势先赢一半", shortTag: "虎吧你气势", strong: ["LN","JL","HL","NM"], medium: ["HE","TJ","BJ","SD"] },
        { id: "opt_angry_yue", label: "“痴线啊”“收皮啦”或“唔好搞事”，语速快自带重音", shortTag: "痴线收皮啦", strong: ["GD","HK","MO","GX"], medium: ["HI","FJ"] },
        { id: "opt_angry_wu_other", label: "“十三点”“脑子瓦特”，或者直球“欠收拾/真无语”", shortTag: "十三点瓦特", strong: ["SH","JS","ZJ","AH","BJ","TJ","HE","SD","HA","SX","SN","GS","QH","NX","XJ","HB","HN","JX","FJ","TW","HI","XZ"], medium: ["LN"] }
      ]
    },
    {
      id: "q_xhs_ending_particle", category: "dialect", categoryLabel: "嘴替暗号",
      text: "发微信聊天，你打字总忍不住在句尾加哪种语气词？",
      options: [
        { id: "opt_part_la", label: "“啦、喔、耶、咧”，读起来软乎乎的像撒娇", shortTag: "句尾啦喔咧", strong: ["TW","FJ","GD","HK","MO","HI","GX","SH","ZJ","JS"], medium: ["JX","HN"] },
        { id: "opt_part_ma", label: "“嘛、撒、哈、哦”，带着慢悠悠的松弛尾音", shortTag: "句尾嘛撒哦", strong: ["SC","CQ","GZ","YN","HB","HN","SN","GS","QH","NX","XJ"], medium: ["SX","AH"] },
        { id: "opt_part_bei", label: "“呗、咧、嘞、呀”，干脆利落透着直爽劲", shortTag: "句尾呗嘞呀", strong: ["BJ","TJ","HE","SD","HA","SX","LN","JL","HL","NM","AH"], medium: ["JS","SN"] }
      ]
    },
    {
      id: "q_xhs_praise_pretty", category: "dialect", categoryLabel: "嘴替暗号",
      text: "夸一个女生“长得真好看/真洋气”，老家地道说法是？",
      options: [
        { id: "opt_pretty_jun", label: "夸“真俊”、“水灵”或者“长得真板正 / 周正”", shortTag: "真俊真水灵", strong: ["SD","HA","HE","BJ","TJ","LN","JL","HL","NM","SX","SN","GS","NX","XJ","AH","JS"], medium: ["QH","HB"] },
        { id: "opt_pretty_liang", label: "夸“好靓女”、“真标致”，或者“长得真乖惨了”", shortTag: "好靓真乖派", strong: ["GD","HK","MO","GX","HI","FJ","TW","SC","CQ","GZ","YN","HN","JX"], medium: ["HB","ZJ"] },
        { id: "opt_pretty_qiao", label: "夸“真灵”、“洋盘”、“精致”或者“长得真俏”", shortTag: "真灵洋盘派", strong: ["SH","ZJ","JS","AH","HB","JX"], medium: ["TW","FJ"] }
      ]
    },
    {
      id: "q_xhs_ac_heating", category: "climate", categoryLabel: "体感暴击",
      text: "家里空调遥控器上的“制热键”，在老家的真实命运是？",
      options: [
        { id: "opt_ac_heat_never", label: "纯属摆设！屋里有集中供暖，谁大冬天开空调啊", shortTag: "制热纯摆设", strong: ["BJ","TJ","HE","SX","NM","LN","JL","HL","SD","SN","GS","QH","NX","XJ"], medium: ["HA","XZ"] },
        { id: "opt_ac_heat_life", label: "冬天救命稻草！边心疼电费边把制热开到28度", shortTag: "制热电费痛", strong: ["SH","JS","ZJ","AH","HB","HN","JX","SC","CQ","GZ"], medium: ["HA","FJ"] },
        { id: "opt_ac_heat_cool", label: "不少家庭买的是单冷空调，一年只靠制冷续命", shortTag: "单冷空调党", strong: ["GD","GX","HI","FJ","HK","MO","TW","YN"], medium: ["GZ"] }
      ]
    },
    {
      id: "q_xhs_sun_mood", category: "climate", categoryLabel: "体感暴击",
      text: "周末突然出了个大晴天，老家人的统一默契反应是？",
      options: [
        { id: "opt_sun_rush", label: "全城沸腾！公园长满晒太阳的人，阳台秒晒被子", shortTag: "出太阳沸腾", strong: ["SC","CQ","GZ","HB","HN","JX","ZJ","SH","JS","AH","GD","FJ"], medium: ["GX","HK","MO","TW"] },
        { id: "opt_sun_normal", label: "大晴天太日常了，平时反而嫌太晒只想找阴凉", shortTag: "晴天日常派", strong: ["BJ","TJ","HE","SX","NM","LN","JL","HL","SD","HA","SN","GS","QH","NX","XJ","XZ","YN","HI"], medium: ["GX","GD"] }
      ]
    },
    {
      id: "q_xhs_worship_vibe", category: "festival", categoryLabel: "过节画风",
      text: "过年过节家里拜神祈福，哪种阵仗你从小看到大？",
      options: [
        { id: "opt_worship_grand", label: "烧猪三牲、鲜花果盘配舞狮游神，仪式感直接拉满", shortTag: "游神舞狮派", strong: ["FJ","GD","HK","MO","TW","HI","GX"], medium: ["ZJ","JX"] },
        { id: "opt_worship_classic", label: "摆几盘菜果点香祈福，长辈念叨保佑全家平安", shortTag: "诚心上香派", strong: ["ZJ","JS","SH","AH","JX","HN","HB","SC","CQ","GZ","YN","HA","SD","HE","SX","SN"], medium: ["LN","JL","HL","GS"] },
        { id: "opt_worship_light", label: "家里没太多繁复规矩，过节重点就是团聚吃顿好的", shortTag: "干饭团聚派", strong: ["BJ","TJ","LN","JL","HL","NM","XJ","QH","NX","XZ","GS"], medium: ["SH","JS","SC"] }
      ]
    },
    {
      id: "q_xhs_newyear_goods", category: "festival", categoryLabel: "过节画风",
      text: "腊月走进老家阳台或窗台，一眼看见的“年味剧透”是？",
      options: [
        { id: "opt_ny_sausage", label: "整排油亮香肠、烟熏腊肉和酱鸭风干鸡，满屋飘香", shortTag: "阳台腊味墙", strong: ["SC","CQ","GZ","YN","HN","HB","JX","AH","JS","ZJ","SH","GD","GX","FJ"], medium: ["SN","TW"] },
        { id: "opt_ny_freeze", label: "阳台秒变天然大冰柜！整袋饺子、冻肉冻鱼堆成山", shortTag: "阳台大冰柜", strong: ["HL","JL","LN","NM","XJ","QH","GS","NX","HE","BJ","TJ","SX","SD","HA","SN"], medium: ["XZ"] },
        { id: "opt_ny_flowers", label: "年桔盆栽、水仙桃花，配上满满海味干货礼盒", shortTag: "年桔干货盒", strong: ["GD","HK","MO","HI","FJ","TW","GX"], medium: ["ZJ","SH"] }
      ]
    }
  ];

  global.QUESTION_BANK_147 = BANK;
  global.QUESTION_BANK_129 = BANK;
})(typeof window !== 'undefined' ? window : this);
