
    (function () {
      'use strict';

      // ============================================================
      // 0. 兼容检测与小红书小工具容器能力辅助（ES2017 / Chrome 61 基线）
      // ============================================================
      function detectFlexGapSupport() {
        try {
          if (!document.body) return;
          const flex = document.createElement('div');
          flex.style.position = 'absolute';
          flex.style.visibility = 'hidden';
          flex.style.display = 'flex';
          flex.style.flexDirection = 'column';
          flex.style.rowGap = '1px';
          flex.appendChild(document.createElement('div'));
          flex.appendChild(document.createElement('div'));
          document.body.appendChild(flex);
          const supported = flex.scrollHeight === 1;
          if (flex.parentNode) flex.parentNode.removeChild(flex);
          if (supported) document.documentElement.classList.add('supports-flex-gap');
        } catch (_) {}
      }

      function readBuildVersion(launchOptions) {
        const miniToolEnv = launchOptions && launchOptions.miniToolEnv;
        const value = miniToolEnv && miniToolEnv.buildVersion;
        if (typeof value !== 'number' && typeof value !== 'string') return null;
        if (!/^[1-9]\d{6,}$/.test(String(value))) return null;
        const version = Number(value);
        return Number.isSafeInteger(version) ? version : null;
      }

      async function getBuildVersion() {
        const xhs = window.xhs;
        const syncBuildVersion = readBuildVersion(xhs && xhs.launchOptions);
        if (syncBuildVersion !== null) return syncBuildVersion;
        const miniTool = xhs && xhs.miniTool;
        if (!miniTool || typeof miniTool.getLaunchOptions !== 'function') return null;
        try {
          const launchOptions = await miniTool.getLaunchOptions();
          return readBuildVersion(launchOptions);
        } catch (_) {
          return null;
        }
      }

      function getClientVersion(buildVersion) {
        return Number.isSafeInteger(buildVersion) && buildVersion > 0
          ? Math.floor(buildVersion / 1000)
          : null;
      }

      function isClientVersionAtLeast(buildVersion, minimumClientVersion) {
        const clientVersion = getClientVersion(buildVersion);
        return clientVersion !== null && clientVersion >= minimumClientVersion;
      }

      async function getMiniToolForClient(minimumClientVersion, methodNames) {
        const buildVersion = await getBuildVersion();
        if (!isClientVersionAtLeast(buildVersion, minimumClientVersion)) return null;
        const miniTool = window.xhs && window.xhs.miniTool;
        if (!miniTool || !methodNames.every(function (name) { return typeof miniTool[name] === 'function'; })) {
          return null;
        }
        return miniTool;
      }

      function applyContainerWindowInfo(info) {
        if (!info) return;
        const menuButtons = info.menuButtons || {};
        const capsule = menuButtons.capsule;
        const isVisibleRect = function (rect) { return rect && rect.width > 0 && rect.height > 0; };
        const buttonRects = isVisibleRect(capsule)
          ? [capsule]
          : [menuButtons.back, menuButtons.me, menuButtons.share].filter(isVisibleRect);
        const safeTop = (info.safeArea && Number.isFinite(info.safeArea.top)) ? info.safeArea.top : 0;
        const contentTop = buttonRects.reduce(function (top, rect) {
          return Math.max(top, rect.bottom);
        }, safeTop);
        if (contentTop > 0) {
          document.documentElement.style.setProperty('--content-top', Math.max(14, Math.round(contentTop + 8)) + 'px');
        }
      }

      async function refreshContainerWindowInfo() {
        const miniTool = await getMiniToolForClient(9490, ['getWindowInfo']);
        if (!miniTool) return;
        try {
          const info = await miniTool.getWindowInfo();
          applyContainerWindowInfo(info);
        } catch (_) {}
      }

      function initContainerWindowAvoidance() {
        const xhs = window.xhs;
        const initInfo = xhs && xhs.launchOptions && xhs.launchOptions.miniToolEnv && xhs.launchOptions.miniToolEnv.windowInfo;
        if (initInfo) applyContainerWindowInfo(initInfo);
        refreshContainerWindowInfo();
        let resizeTimer = null;
        window.addEventListener('resize', function () {
          if (resizeTimer) clearTimeout(resizeTimer);
          resizeTimer = setTimeout(refreshContainerWindowInfo, 120);
        });
      }


      // ============================================================
      // 1. 全国 34 省基础档案（具体 102 座宝藏城市由下方 TREASURE_CITIES 统一维护）
      // ============================================================
      const PROVINCES = [
        { id: 'BJ', name: '北京', region: 'N', trait: '京味儿松弛感', xhsTitle: "局气指南针本针", xhsVerdict: "脑子里自带东南西北，嘴里永远带着吞音儿化音，麻酱和小葱蘸酱是底线。", xhsHashtags: ["#测测你的精神籍贯","#北京人DNA动了","#被生活细节出卖了"] },
        { id: 'TJ', name: '天津', region: 'N', trait: '相声捧哏天赋', xhsTitle: "松弛捧哏艺术家", xhsVerdict: "万物皆可喊“姐姐”，碳水快乐靠大饼卷一切，聊三句话就能抖出一个包袱。", xhsHashtags: ["#测测你的精神籍贯","#天津人的松弛感","#万物皆可姐姐"] },
        { id: 'HE', name: '河北', region: 'N', trait: '环京实在基因', xhsTitle: "低调碳水隐形王者", xhsVerdict: "看着平平无奇其实啥口味都接得住，驴肉火烧配牛肉板面，早晚温差自带抗冻属性。", xhsHashtags: ["#测测你的精神籍贯","#河北人实录","#低调干饭王"] },
        { id: 'SX', name: '山西', region: 'N', trait: '面食陈醋之魂', xhsTitle: "老陈醋忠实信徒", xhsVerdict: "进面馆先看桌上有无老陈醋，一天三顿面食能吃出三十种花样，绝不重样。", xhsHashtags: ["#测测你的精神籍贯","#山西人有多爱吃醋","#碳水脑袋狂喜"] },
        { id: 'NM', name: '内蒙古', region: 'N', trait: '草原豪爽气场', xhsTitle: "手把肉豪迈星人", xhsVerdict: "嘴上说“不远”，导航一看几百公里；早起咸奶茶配手把肉，豪爽刻进出厂设置。", xhsHashtags: ["#测测你的精神籍贯","#内蒙古人DNA","#草原硬核日常"] },
        { id: 'LN', name: '辽宁', region: 'NE', trait: '东北喜剧人天赋', xhsTitle: "鸡架海鲜双修王", xhsVerdict: "既有海风和炒蚬子的鲜，又丢不下熏拌烤鸡架的魂，开口自带喜剧人节奏。", xhsHashtags: ["#测测你的精神籍贯","#辽宁人有多爱鸡架","#自带BGM的方言"] },
        { id: 'JL', name: '吉林', region: 'NE', trait: '冰雪热心老铁魂', xhsTitle: "雾凇冷面浪漫派", xhsVerdict: "冬天看雾凇泡温泉，碗里少不了现压酸甜冷面和雪衣豆沙，屋里短袖吃冰棍。", xhsHashtags: ["#测测你的精神籍贯","#吉林人日常","#冬天屋里穿短袖"] },
        { id: 'HL', name: '黑龙江', region: 'NE', trait: '硬核冰城浪漫', xhsTitle: "大街卖雪糕硬核党", xhsVerdict: "零下三十度也能穿短袖在屋里吃冻梨，雪糕论箱摆大街，搓澡是终极精神SPA。", xhsHashtags: ["#测测你的精神籍贯","#黑龙江人过冬","#搓澡真香"] },
        { id: 'SH', name: '上海', region: 'E', trait: '精致Citywalk魂', xhsTitle: "咖啡与边界感代表", xhsVerdict: "早饭生煎葱油拌面，下午手握冰美式，炒菜放糖提鲜，体面和分寸感拿捏极稳。", xhsHashtags: ["#测测你的精神籍贯","#上海人DNA动了","#咖啡续命日常"] },
        { id: 'JS', name: '江苏', region: 'E', trait: '散装学霸基因', xhsTitle: "跨江散装课代表", xhsVerdict: "省内跨条江像跨省，既有甜鲜汤包盐水鸭，也能炫把子肉锅盖面，高铁窗外全平原。", xhsHashtags: ["#测测你的精神籍贯","#散装江苏实锤","#被系统扒穿了"] },
        { id: 'ZJ', name: '浙江', region: 'E', trait: '包邮区搞钱嗅觉', xhsTitle: "十里不同音搞钱王", xhsVerdict: "隔壁县城话都自带加密，嘴上喊着“不辣”，手里拎着清蒸海鲜和梅干菜烧饼。", xhsHashtags: ["#测测你的精神籍贯","#浙江人日常","#十里不同音"] },
        { id: 'AH', name: '安徽', region: 'E', trait: '温润徽派烟火气', xhsTitle: "南北口味全能战士", xhsVerdict: "吃得了重香臭鳜鱼毛豆腐，也炫得下牛肉板面和老母鸡汤，夹在中间啥梗都懂。", xhsHashtags: ["#测测你的精神籍贯","#安徽人被猜中了","#南北通吃体质"] },
        { id: 'FJ', name: '福建', region: 'S', trait: '功夫茶爱拼精神', xhsTitle: "功夫茶与沙茶信徒", xhsVerdict: "进门先泡两轮功夫茶，彩椒已是吃辣底线，过节游神仪式感直接拉满全场。", xhsHashtags: ["#测测你的精神籍贯","#福建人DNA动了","#胡建人的日常"] },
        { id: 'JX', name: '江西', region: 'C', trait: '隐形吃辣战神魂', xhsTitle: "低调吃辣隐藏BOSS", xhsVerdict: "平时不声不响，端上干拌粉配瓦罐汤和鲜辣小炒，直接把外地朋友辣到怀疑人生。", xhsHashtags: ["#测测你的精神籍贯","#江西辣有多狠","#拌粉配瓦罐汤"] },
        { id: 'SD', name: '山东', region: 'N', trait: '厚道好客格局', xhsTitle: "实在人碳水大户", xhsVerdict: "见人热情张口叫“老师”，吃面就生蒜、夏天蛤蜊配扎啤，送客恨不得把冰箱打包。", xhsHashtags: ["#测测你的精神籍贯","#好客山东实锤","#吃面不吃蒜香味少一半"] },
        { id: 'HA', name: '河南', region: 'C', trait: '一句“中”的踏实感', xhsTitle: "胡辣汤碳水原教旨", xhsVerdict: "清早一碗滚烫胡辣汤配油馍头直接开机，张口一句“中”，实在劲藏都藏不住。", xhsHashtags: ["#测测你的精神籍贯","#河南人DNA动了","#胡辣汤早起动力"] },
        { id: 'HB', name: '湖北', region: 'C', trait: '过早碳水江湖气', xhsTitle: "碳水过早天花板", xhsVerdict: "边走边嗦热干面是出厂技能，三鲜豆皮配排骨藕汤，冬天靠夹棉省服硬扛湿冷。", xhsHashtags: ["#测测你的精神籍贯","#湖北过早有多绝","#冬季省服上线"] },
        { id: 'HN', name: '湖南', region: 'C', trait: '霸得蛮湘辣快乐', xhsTitle: "鲜辣嗦粉永动机", xhsVerdict: "一天不嗦码子粉浑身难受，辣椒炒肉加紫苏是灵魂，冬天烤火桌盖棉被直接焊死。", xhsHashtags: ["#测测你的精神籍贯","#湖南人嗦粉日常","#小米辣狂魔"] },
        { id: 'GD', name: '广东', region: 'S', trait: '早茶靓汤务实魂', xhsTitle: "烫碗与不太甜裁判", xhsVerdict: "下馆子条件反射先烫碗，微辣已是人生极限，夸甜品最高境界永远是“不太甜”。", xhsHashtags: ["#测测你的精神籍贯","#广东人DNA动了","#饭前烫碗仪式感"] },
        { id: 'GX', name: '广西', region: 'S', trait: '嗦粉酸嘢松弛感', xhsTitle: "万物皆可嗦星人", xhsVerdict: "电驴大军街头称王，老友粉酸笋粉换着嗦，街边酸嘢水果摊让你走两步就破戒。", xhsHashtags: ["#测测你的精神籍贯","#广西人有多爱嗦粉","#酸嘢永远的神"] },
        { id: 'HI', name: '海南', region: 'S', trait: '椰风海韵慢生活', xhsTitle: "暖冬清补凉松弛派", xhsVerdict: "羽绒服常年在衣柜吃灰，下午老爸茶配冰爽清补凉，冬天穿人字拖吹海风太犯规。", xhsHashtags: ["#测测你的精神籍贯","#海南人的冬天","#老爸茶清补凉"] },
        { id: 'CQ', name: '重庆', region: 'SW', trait: '8D魔幻江湖辣魂', xhsTitle: "8D立交活导航", xhsVerdict: "一楼走出去脚下是十楼，红汤火锅只认老牛油九宫格，张口一声“老师”自带江湖气。", xhsHashtags: ["#测测你的精神籍贯","#重庆魔幻地形","#九宫格牛油火锅"] },
        { id: 'SC', name: '四川', region: 'SW', trait: '麻辣巴适松弛感', xhsTitle: "松弛感原教旨主义", xhsVerdict: "天大的事不如先喝杯盖碗茶、搓顿串串冒菜，嘴里的“微微辣”自带花椒暴击。", xhsHashtags: ["#测测你的精神籍贯","#四川人的松弛感","#微辣骗局"] },
        { id: 'GZ', name: '贵州', region: 'SW', trait: '酸汤折耳根品味', xhsTitle: "酸汤折耳根信徒", xhsVerdict: "没有折耳根的蘸水毫无灵魂，红白酸汤配烙锅香迷糊了，夏天天然避暑空调房。", xhsHashtags: ["#测测你的精神籍贯","#贵州折耳根护卫队","#酸汤火锅真香"] },
        { id: 'YN', name: '云南', region: 'SW', trait: '菌子鲜花浪漫派', xhsTitle: "野生菌与鲜花自由人", xhsVerdict: "雨季冒着看小人风险也要炫菌子，四季穿衣随机切换，一碗米线饵丝就能治愈一切。", xhsHashtags: ["#测测你的精神籍贯","#云南吃菌子日常","#四季如春太羡慕"] },
        { id: 'XZ', name: '西藏', region: 'SW', trait: '纯净高原治愈力', xhsTitle: "高原雪山松弛行者", xhsVerdict: "抬头就是自带滤镜的蓝天雪山，酥油茶配牦牛肉干，夏天晚上九点天还亮堂堂。", xhsHashtags: ["#测测你的精神籍贯","#高原日常有多美","#蓝天雪山滤镜"] },
        { id: 'SN', name: '陕西', region: 'NW', trait: '油泼辣子碳水魂', xhsTitle: "油泼辣子碳水战神", xhsVerdict: "宽如裤带的油泼扯面配腊汁肉夹馍，辣子看着红彤彤其实香多过辣，聊咋咧刻进DNA。", xhsHashtags: ["#测测你的精神籍贯","#陕西碳水有多顶","#油泼辣子灵魂"] },
        { id: 'GS', name: '甘肃', region: 'NW', trait: '大漠牛肉面豪气', xhsTitle: "清汤牛肉面守护者", xhsVerdict: "清晨一碗一清二白三红四绿牛肉面唤醒灵魂，夏天浆水面配甜醅子，早晚温差跨两季。", xhsHashtags: ["#测测你的精神籍贯","#甘肃人DNA动了","#牛肉面浆水面"] },
        { id: 'QH', name: '青海', region: 'NW', trait: '盐湖星空清冽感', xhsTitle: "高原老酸奶避暑王", xhsVerdict: "厚奶皮手工老酸奶配酿皮牦牛肉干，别人四十度蒸桑拿时你还在盖薄被避暑。", xhsHashtags: ["#测测你的精神籍贯","#青海避暑天花板","#手工老酸奶真香"] },
        { id: 'NX', name: '宁夏', region: 'NW', trait: '塞上江南养生派', xhsTitle: "滩羊肉辣糊糊行家", xhsVerdict: "手抓滩羊肉嫩到毫无膻味，八宝盖碗茶配滚烫辣糊糊，塞上日落温柔又慢热。", xhsHashtags: ["#测测你的精神籍贯","#宁夏美食被猜中","#滩羊肉辣糊糊"] },
        { id: 'XJ', name: '新疆', region: 'NW', trait: '瓜果烤串氛围感', xhsTitle: "十点天黑瓜果富豪", xhsVerdict: "晚上十点天还亮着刚准备吃晚饭，大盘鸡拌皮带面配甜到齁的哈密瓜，幸福感溢出。", xhsHashtags: ["#测测你的精神籍贯","#新疆人的作息","#瓜果甜到齁"] },
        { id: 'TW', name: '中国台湾', region: 'S', trait: '夜市机车温柔腔', xhsTitle: "软糯尾音夜市达人", xhsVerdict: "聊天句尾自带“喔/啦/耶”软糯滤镜，卤肉饭蚵仔煎加四季冰饮，人情味满格。", xhsHashtags: ["#测测你的精神籍贯","#软糯语气词暴露了","#夜市美食控"] },
        { id: 'HK', name: '中国香港', region: 'S', trait: '冰室高效港风魂', xhsTitle: "冻柠茶效率天花板", xhsVerdict: "走路自带二倍速，冰火菠萝油配丝袜奶茶续命，句尾一句“唔该晒”干脆又体面。", xhsHashtags: ["#测测你的精神籍贯","#港式茶餐厅日常","#冻柠茶续命"] },
        { id: 'MO', name: '中国澳门', region: 'S', trait: '葡挞霓虹慢步调', xhsTitle: "焦糖蛋挞漫游玩家", xhsVerdict: "街角现烤猪扒包配流心蛋挞，杏仁饼和木糠布丁从小吃到大，步调温柔又惬意。", xhsHashtags: ["#测测你的精神籍贯","#中国澳门美食DNA","#猪扒包蛋挞"] }
      ];

      const PROV_MAP = {};
      PROVINCES.forEach(p => { PROV_MAP[p.id] = p; });

      const CATEGORIES = {
        dialect:  { label: '🗣️ 嘴替暗号', pill: 'pill-mint' },
        food:     { label: '🍜 干饭灵魂', pill: 'pill-amber' },
        habit:    { label: '🏮 出厂设置', pill: 'pill-red' },
        climate:  { label: '🌤️ 体感暴击', pill: 'pill-sky' },
        memory:   { label: '🏡 人间烟火', pill: 'pill-gray' },
        festival: { label: '🎆 过节画风', pill: 'pill-red' }
      };

      // ============================================================
      // 2. 147 题库接入与两阶段动态推理引擎（小红书网感改版 · 离线完整移植）
      // ============================================================
      const RAW_QUESTIONS = Array.isArray(window.QUESTION_BANK_147)
        ? window.QUESTION_BANK_147
        : (Array.isArray(window.QUESTION_BANK_129) ? window.QUESTION_BANK_129 : []);
      const PROVINCE_CODES = PROVINCES.map(p => p.id);

      const PRIOR_PEOPLE = 10;
      const CONTRIB_PRIOR_PEOPLE = 2;
      const NONE_OPTION_ID = 'opt_none_of_above';
      const NONE_OPTION_MASS = 0.08;
      const LIKELIHOOD_TEMP = 0.56;
      const MAX_QUESTIONS = 14;

      // 前 4 题隐蔽试探期降权（0.42x）的明显直球题
      const DIRECT_QUESTION_IDS = new Set([
        'q_breakfast',
        'q_slang_word',
        'q_bbq_style',
        'q_snack_street',
        'q_local_soda',
        'q_js_zj_food_pair',
        'q_js_zj_snack'
      ]);

      // ============================================================
      // 3. 持久化与温度校准概率 + 温度平滑成分引擎
      // ============================================================
      const STORAGE_MIN_CLIENT_VERSION = 9460;
      const STORAGE_KEY_LEARNED = 'sh_spiritual_learned_v4';
      const STORAGE_KEY_PRIORS = 'sh_spiritual_priors_v4';
      const STORAGE_KEY_TOTAL = 'sh_spiritual_total_v3';

      let learnedData = {};
      let provincePriors = {};
      let totalPlayed = 0;
      let questionBankCache = null;

      async function getContainerStorage() {
        return getMiniToolForClient(STORAGE_MIN_CLIENT_VERSION, ['getStorage', 'setStorage']);
      }

      async function readStorageValue(miniTool, key) {
        try {
          const res = await miniTool.getStorage({ key: key });
          const data = res && res.data;
          if (data === null || data === undefined || data === '') return null;
          return data;
        } catch (_) {
          return null;
        }
      }

      async function writeStorageValue(miniTool, key, dataStr) {
        try {
          const res = await miniTool.setStorage({ key: key, data: dataStr });
          return !!(res && res.errMsg === 'setStorage:ok');
        } catch (_) {
          return false;
        }
      }

      async function loadStorage() {
        const miniTool = await getContainerStorage();
        if (!miniTool) return;
        try {
          const raw = await readStorageValue(miniTool, STORAGE_KEY_LEARNED);
          if (raw && Object.keys(learnedData).length === 0) {
            const parsed = JSON.parse(raw);
            if (parsed && typeof parsed === 'object') learnedData = parsed;
          }
          const rawPriors = await readStorageValue(miniTool, STORAGE_KEY_PRIORS);
          if (rawPriors && Object.keys(provincePriors).length === 0) {
            const parsedPriors = JSON.parse(rawPriors);
            if (parsedPriors && typeof parsedPriors === 'object') provincePriors = parsedPriors;
          }
          const t = await readStorageValue(miniTool, STORAGE_KEY_TOTAL);
          if (t !== null && !isNaN(Number(t)) && totalPlayed === 0) {
            totalPlayed = Number(t);
          }
          invalidateQuestionBankCache();
          updateStats();
        } catch (_) {}
      }

      async function saveStorage() {
        const miniTool = await getContainerStorage();
        if (!miniTool) return false;
        try {
          await writeStorageValue(miniTool, STORAGE_KEY_LEARNED, JSON.stringify(learnedData));
          await writeStorageValue(miniTool, STORAGE_KEY_PRIORS, JSON.stringify(provincePriors));
          await writeStorageValue(miniTool, STORAGE_KEY_TOTAL, JSON.stringify(totalPlayed));
          return true;
        } catch (_) {
          return false;
        }
      }

      function invalidateQuestionBankCache() {
        questionBankCache = null;
      }

      function sumArr(xs) {
        let s = 0;
        for (let i = 0; i < xs.length; i++) s += xs[i];
        return s;
      }

      function normalizeArr(xs) {
        const total = sumArr(xs);
        if (total <= 0) return xs.map(() => 1 / xs.length);
        return xs.map(x => x / total);
      }

      function withNoneOption(rawDef) {
        const alreadyHas = rawDef.options.some(o => o.id === NONE_OPTION_ID || o.label === '以上均没有' || o.label === '都不是，纯路人' || o.isFallbackNone);
        if (alreadyHas) return rawDef;
        return Object.assign({}, rawDef, {
          options: rawDef.options.concat([
            { id: NONE_OPTION_ID, label: '都不是，纯路人', shortTag: '纯路人视角', isFallbackNone: true }
          ])
        });
      }

      function getPriorWeightsForProvince(def, code) {
        const hasPrior = def.options.some(o => (o.strong && o.strong.length) || (o.medium && o.medium.length));
        if (!hasPrior) {
          const each = CONTRIB_PRIOR_PEOPLE / def.options.length;
          return def.options.map(() => each);
        }
        const hasFallback = def.options.some(o => o.isFallbackNone);
        const realRaw = def.options.map(o => {
          if (o.isFallbackNone) return 0;
          if (o.strong && o.strong.includes(code)) return 10.5;
          if (o.medium && o.medium.includes(code)) return 3.5;
          return 0.6;
        });
        const realSum = sumArr(realRaw);
        const fallbackCount = def.options.filter(o => o.isFallbackNone).length;
        const fallbackEach = hasFallback ? (NONE_OPTION_MASS * PRIOR_PEOPLE) / fallbackCount : 0;
        const realBudget = hasFallback ? (1 - NONE_OPTION_MASS) * PRIOR_PEOPLE : PRIOR_PEOPLE;
        return def.options.map((o, idx) => {
          if (o.isFallbackNone) return fallbackEach;
          return realSum > 0 ? (realRaw[idx] / realSum) * realBudget : realBudget / Math.max(1, def.options.length - fallbackCount);
        });
      }

      function buildQuestionModel(rawDef) {
        const def = withNoneOption(rawDef);
        const rows = PROVINCE_CODES.map(code => {
          const priors = getPriorWeightsForProvince(def, code);
          const weights = def.options.map((o, idx) => {
            const key = `${def.id}:${o.id}:${code}`;
            const learned = Number(learnedData[key]) || 0;
            return priors[idx] + learned;
          });
          return normalizeArr(weights);
        });
        return {
          id: def.id,
          category: def.category || 'dialect',
          cat: def.category || 'dialect',
          categoryLabel: def.categoryLabel || '',
          text: def.text,
          pairTargets: def.pairTargets || null,
          options: def.options,
          rows
        };
      }

      function getQuestionBank() {
        if (questionBankCache) return questionBankCache;
        const map = new Map();
        RAW_QUESTIONS.forEach(rawDef => {
          if (rawDef && rawDef.id && Array.isArray(rawDef.options) && rawDef.options.length > 0) {
            map.set(rawDef.id, buildQuestionModel(rawDef));
          }
        });
        questionBankCache = map;
        return map;
      }

      function getRankedProbs(probs) {
        return PROVINCES.map(p => ({ id: p.id, prob: probs[p.id] || 0 }))
          .sort((a, b) => b.prob - a.prob);
      }

      function updatePosterior(priorProbs, builtQ, optIdx) {
        const damped = new Array(PROVINCE_CODES.length);
        const joint = new Array(PROVINCE_CODES.length);
        let marginal = 0;
        for (let i = 0; i < PROVINCE_CODES.length; i++) {
          const code = PROVINCE_CODES[i];
          const lik = Math.max(1e-12, builtQ.rows[i][optIdx]);
          const d = Math.pow(lik, LIKELIHOOD_TEMP);
          damped[i] = d;
          const j = (priorProbs[code] || 0) * d;
          joint[i] = j;
          marginal += j;
        }
        const next = {};
        const lift = {};
        if (marginal <= 1e-12) {
          PROVINCE_CODES.forEach(code => {
            next[code] = 1 / PROVINCE_CODES.length;
            lift[code] = 1;
          });
        } else {
          for (let i = 0; i < PROVINCE_CODES.length; i++) {
            const code = PROVINCE_CODES[i];
            next[code] = joint[i] / marginal;
            lift[code] = damped[i] / marginal;
          }
        }
        return { probs: next, lift };
      }

      function chooseNextQuestion(currentProbs, history) {
        const bank = getQuestionBank();
        const used = new Set(history.map(h => h.question.id));
        const lastCategory = history.length > 0 ? history[history.length - 1].question.category : null;
        const isEarlyStealth = history.length < 4;
        const pVec = PROVINCE_CODES.map(code => currentProbs[code] || 0);
        const scored = [];

        bank.forEach(q => {
          if (used.has(q.id)) return;
          let gain = 0;
          const numOpts = q.options.length;
          for (let o = 0; o < numOpts; o++) {
            let marginal = 0;
            for (let i = 0; i < PROVINCE_CODES.length; i++) {
              marginal += pVec[i] * q.rows[i][o];
            }
            if (marginal <= 1e-12) continue;
            for (let i = 0; i < PROVINCE_CODES.length; i++) {
              const likelihood = q.rows[i][o];
              if (pVec[i] > 1e-12 && likelihood > 1e-12) {
                gain += pVec[i] * likelihood * Math.log2(likelihood / marginal);
              }
            }
          }

          const diversityFactor = (lastCategory && q.category === lastCategory) ? 0.90 : 1.0;
          const isDirect = DIRECT_QUESTION_IDS.has(q.id) || Boolean(q.pairTargets);
          const stealthFactor = (isEarlyStealth && isDirect) ? 0.42 : 1.0;
          const targets = q.pairTargets || (q.id.startsWith('q_js_zj_') ? ['JS', 'ZJ'] : null);
          let pairBoost = 1.0;
          if (!isEarlyStealth && targets) {
            let activeCount = 0;
            for (let t = 0; t < targets.length; t++) {
              if ((currentProbs[targets[t]] || 0) >= 0.16) activeCount += 1;
            }
            if (activeCount >= 2) pairBoost = 1.28;
          }
          scored.push({
            q,
            gain,
            pairBoost,
            score: gain * diversityFactor * stealthFactor * pairBoost
          });
        });

        if (scored.length === 0) return null;
        scored.sort((a, b) => b.score - a.score);

        let pick;
        if (history.length === 0) {
          const pool = scored.slice(0, Math.min(6, scored.length));
          pick = pool[Math.floor(Math.random() * pool.length)];
        } else if (history.length <= 2) {
          const pool = scored.slice(0, Math.min(2, scored.length));
          pick = pool[Math.floor(Math.random() * pool.length)];
        } else {
          pick = scored[0];
        }
        return { question: pick.q, gain: pick.gain, pairBoosted: pick.pairBoost > 1 };
      }

      function shouldStopQuiz(currentProbs, history, nextCandidate) {
        if (!nextCandidate) return true;
        const n = history.length;
        if (n >= MAX_QUESTIONS) return true;
        const ranked = getRankedProbs(currentProbs);
        const confidence = ranked[0] ? ranked[0].prob : 0;
        const margin = confidence - (ranked[1] ? ranked[1].prob : 0);
        const uniqueCategories = new Set(history.map(h => h.question.category)).size;
        return (
          (n >= 6 && uniqueCategories >= 3 && confidence >= 0.90 && margin >= 0.55) ||
          (n >= 7 && uniqueCategories >= 3 && confidence >= 0.84 && margin >= 0.55) ||
          (n >= 9 && confidence >= 0.78 && margin >= 0.45) ||
          (n >= 11 && (confidence >= 0.68 || nextCandidate.gain < 0.08))
        );
      }

      function getDecisiveClues(history, provId, limit) {
        const maxCount = limit || 6;
        const nonFallback = history.filter(h => !h.isFallback);
        const boosted = nonFallback
          .filter(h => h.lift && h.lift[provId] > 1 + 1e-10)
          .sort((a, b) => (b.lift[provId] || 0) - (a.lift[provId] || 0));
        if (boosted.length >= Math.min(3, nonFallback.length)) {
          return boosted.slice(0, maxCount);
        }
        const sortedAll = nonFallback
          .slice()
          .sort((a, b) => ((b.lift && b.lift[provId]) || 0) - ((a.lift && a.lift[provId]) || 0));
        return (sortedAll.length ? sortedAll : history).slice(0, maxCount);
      }

      function buildDynamicRoast(q, chosen, nextProbs, history, nextCandidate) {
        if (chosen && chosen.roast) return chosen.roast;
        const n = history.length;
        if (chosen && chosen.isFallbackNone) {
          const fallbackLines = [
            '这题没戳中？伪装得挺深，雷达换个角度继续扫！',
            '好一个滴水不漏！行，我再换道生活细节考考你。',
            '防线很稳嘛，下一题看你藏不藏得住～'
          ];
          return fallbackLines[(n - 1) % fallbackLines.length];
        }
        const tag = (chosen && (chosen.shortTag || chosen.label)) || '关键线索';
        const ranked = getRankedProbs(nextProbs);
        const topProb = ranked[0] ? ranked[0].prob : 0;

        if (n >= 4 && nextCandidate && nextCandidate.pairBoosted) {
          return `「#${tag}」已入档！有两个相邻省份咬得很紧，加一道硬核细分题分高下！`;
        }
        if (n >= 5 && topProb >= 0.72) {
          return `「#${tag}」这波直接实锤！坐标锁定度飙升，答案马上揭晓～`;
        }
        if (n === 1) {
          return `记下「#${tag}」这条生活暗号，34 省排查雷达已开机！`;
        }
        if (n <= 4) {
          return `捕捉到「#${tag}」习惯特征，候选范围已经悄悄缩小一大圈了～`;
        }
        const catLines = {
          food: `「#${tag}」一选，刻在胃里的家乡味彻底藏不住了！`,
          dialect: `「#${tag}」出口自带语音包，方言雷达瞬间滴答响！`,
          climate: `对「#${tag}」这么有共鸣，你的地理坐标正在浮出水面～`,
          habit: `「#${tag}」太真实了！日常细节控雷达再记一分～`,
          festival: `「#${tag}」年味细节拉满，你的精神籍贯轮廓越来越清晰！`,
          memory: `「#${tag}」瞬间有画面感了，答案呼之欲出～`
        };
        return catLines[q.category] || `记下「#${tag}」这条线索，灵魂雷达正在加速定位中…`;
      }

      // 温度平滑成分拆解（展示前三省 + 其余省份共 4 条合计 100%，其余省份附带其概率组成前三）
      function computeDnaBreakdown(probs) {
        const gamma = 0.36;
        const powered = PROVINCES.map(p => Object.assign({}, p, {
          rawProb: probs[p.id] || 0,
          score: Math.pow(Math.max(1e-6, probs[p.id] || 0), gamma)
        })).sort((a, b) => b.score - a.score);

        const top3 = powered.slice(0, 3);
        const othersTop3 = powered.slice(3, 6);
        const restRawProb = powered.slice(3).reduce((s, i) => s + i.rawProb, 0);
        const othersScore = Math.pow(Math.max(1e-6, restRawProb), gamma);
        const total4Score = top3.reduce((s, i) => s + i.score, 0) + othersScore;

        const items = top3.map(item => Object.assign({}, item, {
          pct: Math.max(5, Math.round((item.score / total4Score) * 100))
        }));
        let othersPct = Math.max(4, Math.round((othersScore / total4Score) * 100));

        const diff = 100 - (items.reduce((s, i) => s + i.pct, 0) + othersPct);
        if (diff !== 0) items[0].pct += diff;

        return { items, othersPct, othersTop3, fullRanked: powered };
      }

      function generateDnaPersona(items) {
        const p1 = items[0], p2 = items[1], p3 = items[2];
        const isN = r => ['N', 'NE', 'NW'].includes(r);
        const isS = r => ['S', 'SW', 'E', 'C'].includes(r);
        const title1 = p1.xhsTitle || p1.trait;
        const verdict1 = p1.xhsVerdict || '';

        if (p1.pct >= 46) {
          return {
            rarity: '🏅 纯血原住民',
            title: `「${title1}」`,
            desc: verdict1 || `你的精神核心稳稳扎在${p1.name}（${p1.trait}），同时悄悄吸收了一点${p2.name}的${p2.trait}，属于骨子里透着家乡味的类型！`
          };
        }
        if ((isN(p1.region) && isS(p2.region)) || (isS(p1.region) && isN(p2.region))) {
          return {
            rarity: '⚡ 南北双修混血王',
            title: `「${title1} × ${p2.name}灵魂」`,
            desc: verdict1
              ? `${verdict1}还自带${p2.name}的${p2.trait}！`
              : `你的生活习惯完美横跨南北！既有${p1.name}的${p1.trait}，又自带${p2.name}的${p2.trait}，全国餐桌都能处成自己人！`
          };
        }
        if (p1.pct - p3.pct <= 6) {
          return {
            rarity: '🎭 省界端水大师',
            title: `「${title1} · 三省端水体」`,
            desc: `你的${p1.name}、${p2.name}、${p3.name}成分几乎旗鼓相当！灵魂雷达差点烧干 CPU，你是真正的中华文化大融炉！`
          };
        }
        return {
          rarity: '✨ 宝藏跨省混血',
          title: `「${title1} · 混点${p2.name}味」`,
          desc: verdict1
            ? `${verdict1}骨子里还混着${p2.name}的烟火气！`
            : `一半是${p1.name}的烟火气，另一半藏着${p2.name}和${p3.name}的影子，性格立体又充满反差萌！`
        };
      }

      // ============================================================
      // 4. Web Audio 轻量音效 & 纯本地 Canvas 礼花
      // ============================================================
      let soundEnabled = true;
      let audioCtx = null;

      function ensureAudio() {
        if (!soundEnabled) return null;
        try {
          if (!audioCtx) {
            const Ctx = window.AudioContext || window.webkitAudioContext;
            if (Ctx) audioCtx = new Ctx();
          }
          if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
          return audioCtx;
        } catch (e) { return null; }
      }

      function playTone(freq, dur, type, vol, delay) {
        const ctx = ensureAudio();
        if (!ctx) return;
        try {
          const now = ctx.currentTime + (delay || 0);
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = type || 'sine';
          osc.frequency.setValueAtTime(freq, now);
          g.gain.setValueAtTime(0.001, now);
          g.gain.exponentialRampToValueAtTime(vol || 0.08, now + 0.015);
          g.gain.exponentialRampToValueAtTime(0.001, now + dur);
          osc.connect(g);
          g.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + dur + 0.02);
        } catch (e) {}
      }

      function sfxClick() {
        playTone(587.33, 0.08, 'triangle', 0.07, 0);
        playTone(880, 0.1, 'sine', 0.05, 0.04);
      }

      function sfxReveal() {
        playTone(523.25, 0.14, 'triangle', 0.08, 0);
        playTone(659.25, 0.14, 'triangle', 0.08, 0.09);
        playTone(783.99, 0.16, 'triangle', 0.08, 0.18);
        playTone(1046.5, 0.3, 'sine', 0.09, 0.27);
      }

      let confettiFrame = null;
      function stopConfetti() {
        if (confettiFrame) {
          cancelAnimationFrame(confettiFrame);
          confettiFrame = null;
        }
        const canvas = document.getElementById('confetti-canvas');
        if (canvas) {
          const ctx = canvas.getContext('2d');
          if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
      }
      function fireLocalConfetti() {
        const canvas = document.getElementById('confetti-canvas');
        const ctx = canvas.getContext('2d');
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        canvas.width = window.innerWidth * dpr;
        canvas.height = window.innerHeight * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const colors = ['#FF2442', '#FFB84D', '#16B89A', '#3B82F6', '#FF5C77'];
        const particles = [];
        const cx = window.innerWidth / 2;
        const cy = window.innerHeight * 0.4;

        for (let i = 0; i < 60; i++) {
          const a = Math.random() * Math.PI * 2;
          const sp = 3 + Math.random() * 6.5;
          particles.push({
            x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 3.5,
            size: 5 + Math.random() * 5, color: colors[i % colors.length],
            rot: Math.random() * 360, vrot: (Math.random() - 0.5) * 12, life: 1
          });
        }

        if (confettiFrame) cancelAnimationFrame(confettiFrame);
        function step() {
          ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
          let alive = false;
          particles.forEach(p => {
            p.x += p.vx; p.y += p.vy; p.vy += 0.18; p.vx *= 0.985;
            p.rot += p.vrot; p.life -= 0.016;
            if (p.life > 0) {
              alive = true;
              ctx.save();
              ctx.globalAlpha = Math.max(0, p.life);
              ctx.translate(p.x, p.y);
              ctx.rotate((p.rot * Math.PI) / 180);
              ctx.fillStyle = p.color;
              ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
              ctx.restore();
            }
          });
          if (alive) confettiFrame = requestAnimationFrame(step);
          else ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        }
        confettiFrame = requestAnimationFrame(step);
      }

      // ============================================================
      // 5. 状态管理与 UI 渲染
      // ============================================================

      const TREASURE_CITIES_RAW = [{"no":1,"id":"c001","provId":"LN","provName":"辽宁","city":"锦州","landmark":"笔架山天桥","code":"JNZ","py":"JINZHOU","hasAirport":true,"trainStation":"锦州站","season":"5至9月看潮汐天桥","reason":"海水退去时，笔架山与岸边之间露出卵石路，让锦州的海滨风景变成一段可以亲脚走过的潮汐体验。","specs":[["锦州小菜礼盒","约¥24/盒","把当地常见的酱腌小菜装成一盒，配粥很开胃"],["东北烧烤蘸料","约¥19/袋","孜然和辣椒香气浓，在家烤串撒一把就够味"]],"itin":["先逛辽沈战役纪念馆了解城史，傍晚沿凌河夜市找烧烤","按退潮时刻到笔架山看天桥，在景区许可时段往返海岸","从广济寺古建筑群步行到古塔公园，午后回锦州站"]},{"no":2,"id":"c002","provId":"LN","provName":"辽宁","city":"本溪","landmark":"关门山红叶","code":"SHE","py":"BENXI","hasAirport":true,"trainStation":"本溪站","season":"9至10月赏枫叶","reason":"关门山的红叶沿溪谷由浅入深，水洞又藏着完全不同的地下河景，在本溪能把两种山水放进一趟旅程。","specs":[["桓仁冰酒","约¥180/瓶","冻葡萄榨汁酿出的酒甜润饱满，冰镇后香气更清"],["本溪山核桃","约¥35/500克","核桃仁有明显坚果香，选密封小袋带回去更方便"]],"itin":["到本溪站后去本溪水洞乘船，逛完地质博物馆宿小市","早到关门山沿溪谷的游览步道看枫林，下午回小市休息","从小市去老边沟走一段溪畔红叶路，午后回本溪市区"]},{"no":3,"id":"c003","provId":"JL","provName":"吉林","city":"长白山","landmark":"天池","code":"NBS","py":"CHANGBAISHAN","hasAirport":true,"trainStation":"长白山站","season":"7至9月登山看天池","reason":"晴天的天池像嵌在火山口里的一块蓝玻璃，北坡的瀑布和温泉蒸汽，让火山地貌有了声响和温度。","specs":[["长白山人参","约¥80/盒","选标明产地和参龄的林下参或园参，切薄片煮汤"],["延边松子","约¥58/250克","烘烤后松香明显，挑原味小包装更能吃出清甜"]],"itin":["抵达长白山站后去二道白河镇，沿美人松公园散步","从北景区集散中心进山看天池，沿换乘线路游瀑布和温泉","留半天作天池天气机动，未上山就去二道白河镇看湿地"]},{"no":4,"id":"c004","provId":"JL","provName":"吉林","city":"蛟河","landmark":"红叶谷","code":"CGQ","py":"JIAOHE","hasAirport":true,"trainStation":"蛟河西站","season":"9至10月看秋叶","reason":"蛟河红叶谷的彩林顺溪谷层层铺开，再到庆岭吃现炖活鱼，山里的秋色和水边的鲜味都能尝到。","specs":[["庆岭活鱼","约¥65/斤","铁锅炖鱼吸足汤汁，鱼肉蘸点浓汤吃尤其下饭"],["蛟河黑木耳","约¥32/250克","干耳容易泡发，吃起来脆嫩，拌蒜汁就很清爽"]],"itin":["从蛟河西站到市区落脚，下午沿蛟河河岸走走再找晚饭","早上进蛟河红叶谷沿溪赏枫，午后在庆岭吃铁锅炖鱼","从庆岭沿松花湖岸看湖湾山色，午后回蛟河西站乘车"]},{"no":5,"id":"c005","provId":"HL","provName":"黑龙江","city":"漠河","landmark":"北极村","code":"OHE","py":"MOHE","hasAirport":true,"trainStation":"漠河站","season":"12至2月赏雪景","reason":"从漠河市区一路向北，白桦林、黑龙江冰面和边境村落逐渐展开，冬天清透的光最能显出这里的空旷。","specs":[["漠河野生蓝莓干","约¥38/150克","酸甜果香集中，作车上零食或泡进酸奶都合适"],["大兴安岭白桦汁","约¥18/瓶","冰镇后味道更清淡，买时看配料是否另加了糖"]],"itin":["抵达漠河站后走松苑和北极星广场，傍晚留在市区","由市区北上到北极村，沿中俄界江一侧看冰雪和木屋","从北极村南返，顺路停白桦林拍雪景，再回漠河站"]},{"no":6,"id":"c006","provId":"HL","provName":"黑龙江","city":"伊春","landmark":"汤旺河石林","code":"LDS","py":"YICHUN","hasAirport":true,"trainStation":"伊春西站","season":"9至10月看彩林","reason":"花岗岩石峰从林海里拔起，沿汤旺河石林慢慢走，可以把小兴安岭的山石和秋色一起看个尽兴。","specs":[["伊春黑木耳","约¥36/250克","泡开后耳片厚实有脆劲，适合炒肉片或做凉拌"],["伊春蓝莓果干","约¥32/150克","带着明显野果酸香，拌酸奶或配坚果都很方便"]],"itin":["到伊春西站后转伊美区，逛伊春博物馆和水上公园","从伊美区北上五营国家森林公园，游红松林后住汤旺县","早进汤旺河石林沿栈道看花岗岩奇峰，下午回伊春市区"]},{"no":7,"id":"c007","provId":"HL","provName":"黑龙江","city":"齐齐哈尔","landmark":"扎龙湿地","code":"NDG","py":"QIQIHAER","hasAirport":true,"trainStation":"齐齐哈尔站","season":"5至9月看丹顶鹤","reason":"扎龙芦苇湿地有敞亮的天际线，丹顶鹤和草甸一起入镜，回齐齐哈尔城里还能围着烤盘吃肉。","specs":[["齐齐哈尔烤肉","约¥65/份","现拌牛肉上烤盘很快出汁，配东北蘸料香气足"],["克东腐乳","约¥18/瓶","红方咸香扎实，拌粥就饭都好，买小瓶容易携带"]],"itin":["抵站后游龙沙公园老园区，傍晚在市区吃当地烤肉","从市区直去扎龙湿地，沿开放栈道观鹤和芦苇水面","去昂昂溪博物馆了解遗址，再看昂昂溪罗西亚大街"]},{"no":8,"id":"c008","provId":"HL","provName":"黑龙江","city":"黑河","landmark":"瑷珲古城","code":"HEK","py":"HEIHE","hasAirport":true,"trainStation":"黑河站","season":"6至9月看界江风光","reason":"黑龙江把两岸城镇连成一个开阔画面，瑷珲古城则留下边境往事，适合一边看江一边读地方史。","specs":[["黑河大豆","约¥16/500克","颗粒饱满豆香朴素，泡发后打豆浆或炖菜都适合"],["孙吴沙棘原浆","约¥35/盒","酸味明亮、果香浓，按个人口味加温水慢慢兑开"]],"itin":["到黑河站后去江边沿岸散步，黄昏看对岸城市灯光","从市区南下瑷珲镇，参观瑷珲历史陈列馆和古城遗迹","回黑河城区逛中俄民族风情园，留出时间回黑河站"]},{"no":9,"id":"c009","provId":"NM","provName":"内蒙古","city":"阿尔山","landmark":"驼峰岭天池","code":"YIE","py":"AERSHAN","hasAirport":true,"trainStation":"阿尔山站","season":"9月中下旬看秋林","reason":"驼峰岭天池静静卧在火山林地里，走完石塘林再抬头看水面，在阿尔山能读出火山和林海之间的联系。","specs":[["阿尔山矿泉水","约¥6/瓶","喝起来清冽顺口，选小瓶装方便在林区徒步时带上"],["阿尔山野生蓝莓干","约¥38/150克","小果酸甜集中，适合分装成随身零食慢慢吃"]],"itin":["抵阿尔山站看老站房，再走温泉街和市区的河畔步道","住进森林公园游览区，沿换乘路线去驼峰岭看天池","从住宿点继续游石塘林与杜鹃湖，再出园回阿尔山站"]},{"no":10,"id":"c010","provId":"NM","provName":"内蒙古","city":"额尔古纳","landmark":"白桦林","code":"HLD","py":"EERGUNA","hasAirport":true,"trainStation":"海拉尔站","season":"9月中下旬看白桦","reason":"额尔古纳河弯在草甸间划出宽阔曲线，往北便是白桦林和木刻楞村落，三天能看见三种边境风景。","specs":[["额尔古纳列巴","约¥26/个","结实厚切的面包有麦香，配黄油或果酱都合适"],["额尔古纳蓝莓果酱","约¥28/瓶","野果酸香能压住甜味，最简单的吃法是抹列巴"]],"itin":["海拉尔出发到拉布大林住下，傍晚上额尔古纳湿地看河弯","由拉布大林北上经过白桦林景区，继续到恩和住木刻楞","从恩和去室韦看界河和木屋，按预约车辆返海拉尔"]},{"no":11,"id":"c011","provId":"NM","provName":"内蒙古","city":"根河","landmark":"敖鲁古雅使鹿部落","code":"HLD","py":"GENHE","hasAirport":true,"trainStation":"根河站","season":"6至9月走冷凉林区","reason":"根河的冷凉气候养出了密密的针叶林，走进敖鲁古雅，能从驯鹿、桦树皮器具和老照片认识林中生活。","specs":[["根河野生蓝莓干","约¥38/150克","野果味酸甜而集中，泡水或直接嚼都有清香"],["根河桦树皮工艺品","约¥45/件","小盒保留桦树皮的天然纹路，装点随身小物合适"]],"itin":["到根河后先逛冷极广场和河滨步道，入夜回市区住","从市区去敖鲁古雅使鹿部落，沿参观区看驯鹿和桦屋","走敖鲁古雅使鹿文化博物馆了解器具，午后回根河站"]},{"no":12,"id":"c012","provId":"NM","provName":"内蒙古","city":"鄂尔多斯","landmark":"响沙湾","code":"DSN","py":"EERDUOSI","hasAirport":true,"trainStation":"鄂尔多斯站","season":"5至9月观沙漠日落","reason":"响沙湾的沙脊向远处层层推开，走出沙漠又能在康巴什看到草原城市建筑，鄂尔多斯的尺度变化很大。","specs":[["鄂尔多斯奶酪","约¥32/250克","奶味扎实带一点酸，配咸奶茶吃更像当地吃法"],["鄂尔多斯羊绒围巾","约¥350/条","羊绒轻暖柔软，挑选时看纤维含量和织物标签"]],"itin":["抵鄂尔多斯站后游康巴什博物馆与乌兰木伦湖滨","从康巴什北上达拉特旗进响沙湾，下午在沙丘等夕照","回伊金霍洛旗参观成吉思汗陵旅游区，再到车站离开"]},{"no":13,"id":"c013","provId":"NM","provName":"内蒙古","city":"额济纳旗","landmark":"胡杨林","code":"EJN","py":"EJINAQI","hasAirport":true,"trainStation":"额济纳站","season":"9月底至10月中赏胡杨","reason":"额济纳的胡杨顺着河道由青转金，沙地上的老树保留着风吹过的痕迹，秋天最适合在林中慢慢走。","specs":[["额济纳蜜瓜","约¥30/个","熟果瓜香浓甜，切开吃汁水丰沛，近途携带更合适"],["额济纳肉苁蓉","约¥68/100克","常见为干切片，挑选有产地与加工信息的合规产品"]],"itin":["抵达达来呼布镇后走镇内河岸，住在胡杨林景区附近","清晨进入额济纳胡杨林，从二道桥依景区接驳游到八道桥","早起北上居延海看芦苇晨光，返镇后到额济纳站乘车"]},{"no":14,"id":"c014","provId":"NM","provName":"内蒙古","city":"阿拉善","landmark":"腾格里沙漠","code":"AXF","py":"ALASHAN","hasAirport":true,"trainStation":"乌海站","season":"5至6月或9至10月","reason":"腾格里的沙丘之间藏着一汪汪湖水，从阿拉善左旗进沙漠，半天就能换一种看地平线的方式。","specs":[["阿拉善肉苁蓉","约¥68/100克","干切片有木质清香，购买时可比对产地及加工标签"],["阿拉善锁阳","约¥38/100克","当地常见晒干切片，小包装写明产地便于挑选留存"]],"itin":["由乌海去巴彦浩特镇，先参观阿拉善博物馆了解沙地","从巴彦浩特到腾格里沙漠营地，跟当地正规车队沿湖看沙丘","早起在营地合规范围看日出，回巴彦浩特后转乌海站"]},{"no":15,"id":"c015","provId":"JL","provName":"吉林","city":"延边","landmark":"防川一眼望三国","code":"YNJ","py":"YANBIAN","hasAirport":true,"trainStation":"延吉西站","season":"6至9月登楼观江","reason":"在防川的观景楼上，图们江向远方铺开，珲春与延吉的朝鲜族风味，又给这段边境路添了记忆。","specs":[["延边辣白菜","约¥25/500克","白菜梗脆辣带一点发酵酸味，配米饭和烤肉都好"],["延边打糕","约¥18/盒","糯米捶出绵软黏劲，再裹黄豆粉带一层豆香"]],"itin":["到延吉西站后逛水上市场，再去中国朝鲜族民俗园","从延吉西坐车到珲春，约车到防川登龙虎阁看图们江","从珲春返回延吉，逛延边博物馆后由延吉西站离开"]},{"no":16,"id":"c016","provId":"BJ","provName":"北京","city":"箭扣长城","landmark":"野长城","code":"PEK","py":"JIANKOUCHANGCHENG","hasAirport":true,"trainStation":"怀柔南站","season":"4至5月或9至10月","reason":"怀柔的山脊托起曲折的长城轮廓，箭扣最显险峻，沿附近开放的慕田峪城墙也能细看关隘地形。","specs":[["怀柔板栗","约¥22/500克","栗仁粉糯而甜，买刚炒出锅的一袋更容易闻到香气"],["怀柔蜂蜜","约¥50/500克","尝得到山花蜜的淡香，选有批次信息的小罐携带"]],"itin":["抵怀柔后先绕雁栖湖西岸走一段，晚上住怀柔城区","去慕田峪开放段登城看敌楼，下午下山回渤海镇","从渤海镇到神堂峪开放步道看山谷，下午回怀柔北站"]},{"no":17,"id":"c017","provId":"TJ","provName":"天津","city":"庄王府","landmark":"清代王府建筑群","code":"TSN","py":"ZHUANGWANGFU","hasAirport":true,"trainStation":"天津站","season":"4至5月或9至10月","reason":"清代庄亲王府的构件被运到天津，重建成今天的李纯祠堂，看殿阁时能体会一座建筑的两地来历。","specs":[["十八街麻花","约¥32/盒","酥脆大麻花耐放，掰开有果仁馅和熟芝麻香"],["天津崩豆","约¥18/250克","炒豆干香爽脆，选小袋既好分装也方便路上吃"]],"itin":["从天津站先去南开白堤路参观庄王府，再逛附近古街","由鼓楼步行去广东会馆和古文化街，晚上到海河边","从民园广场走五大道小洋楼，转解放北路后回天津站"]},{"no":18,"id":"c018","provId":"TJ","provName":"天津","city":"蓟州","landmark":"独乐寺","code":"TSN","py":"JIZHOU","hasAirport":true,"trainStation":"蓟州北站","season":"4至5月或9至10月","reason":"蓟州城里的独乐寺将辽代木构和高大的泥塑留在了同一座楼阁里，出城不远则是盘山和燕山长城。","specs":[["蓟州核桃","约¥28/500克","核桃仁清香带一点回甜，挑干透的带壳果更耐放"],["蓟州盘山磨盘柿","约¥22/盒","扁圆的柿子熟透后软甜，买硬一点的路上更好带"]],"itin":["到蓟州后走渔阳古街与鼓楼，再进独乐寺细看观音阁","从蓟州城区去盘山，沿开放的步道看松林与花岗岩","由城区北上黄崖关登开放长城，下午按原路回蓟州"]},{"no":19,"id":"c019","provId":"HE","provName":"河北","city":"邯郸涉县","landmark":"娲皇宫","code":"HDG","py":"HANDANSHEXIAN","hasAirport":true,"trainStation":"涉县站","season":"4至5月或9至10月","reason":"娲皇宫依太行山崖而建，远看楼阁像悬在半山，涉县周边的石砌村落把山地生活的细节留在了路上。","specs":[["涉县花椒","约¥28/100克","红椒皮香麻突出，做炖菜时少量下锅便能提味"],["涉县核桃","约¥30/500克","核桃仁香浓，带壳买回再剥更容易保存油润口感"]],"itin":["抵涉县后参观八路军一二九师司令部旧址，住县城","从县城到娲皇宫沿开放山道看摩崖刻经与临崖楼阁","到王金庄走石板街和石屋巷，午后返回涉县站乘车"]},{"no":20,"id":"c020","provId":"HE","provName":"河北","city":"崇礼","landmark":"冬奥滑雪场","code":"ZQZ","py":"CHONGLI","hasAirport":true,"trainStation":"崇礼站","season":"12至2月体验滑雪","reason":"崇礼的奥运雪道散布在山谷之间，按水平选一座雪场住下，滑雪和参观冬奥场馆可放在同一片山里。","specs":[["崇礼彩椒","约¥25/盒","鲜椒脆甜颜色亮，适合近途购买后切丝凉拌"],["张家口莜面","约¥18/500克","带有炒莜麦的香气，蒸成窝窝后蘸蒜汁很筋道"]],"itin":["到太子城站后在雪场附近入住，租雪具并熟悉接驳","择太舞或云顶一处雪场滑一天，按自己的水平选道","去崇礼奥林匹克公园看雪如意开放区，再回太子城站"]},{"no":21,"id":"c021","provId":"HE","provName":"河北","city":"潘家口","landmark":"水下长城","code":"CDE","py":"PANJIAKOU","hasAirport":true,"trainStation":"承德南站","season":"5至10月观库区","reason":"长城的山脊在潘家口水库边没入水中，乘正规观光船看岸线，才容易看清这段边墙和库区水位的关系。","specs":[["宽城板栗","约¥25/500克","刚炒时甜香更明显，带壳挑大小均匀的一袋"],["宽城山楂","约¥16/250克","酸味清亮，制成果脯或干片后更适合随身携带"]],"itin":["从承德南站经宽城县城到潘家口库区，住合规码头附近","按库区通航公告乘观光船，从水面看长城入水的山脊","返程在县城参观宽城历史博物馆，午后转回承德南站"]},{"no":22,"id":"c022","provId":"HE","provName":"河北","city":"承德坝上","landmark":"木兰围场","code":"CDE","py":"CHENGDEBASHANG","hasAirport":true,"trainStation":"四合永站","season":"7至9月看草原彩林","reason":"木兰围场的草甸和塞罕坝的林带连成大片开阔地，入秋以后，从林边走到湖边就能看见颜色的层次。","specs":[["围场马铃薯","约¥20/箱","蒸熟后粉面微甜，小个头更适合连皮烤一烤"],["围场金莲花茶","约¥35/盒","干花冲开后色金黄，买时选有产地标注的小袋"]],"itin":["从四合永站到围场县城落脚，提前约好坝上往返用车","从围场县城上塞罕坝，沿开放道路串游七星湖和月亮湖","从塞罕坝去御道口草原森林风景区，午后下坝回四合永"]},{"no":23,"id":"c023","provId":"BJ","provName":"北京","city":"门头沟爨底下","landmark":"明清古村落","code":"PEK","py":"MENTOUGOUCUANDIXIA","hasAirport":true,"trainStation":"北京西站","season":"4至5月或9至10月","reason":"爨底下的院落顺着坡地往上叠，登到对面山腰能看出老村的布局，回到巷子又能细看石墙和门楼。","specs":[["京西白蜜","约¥65/500克","蜜色偏浅而花香细，配温水喝或抹面包都合适"],["门头沟京白梨","约¥25/500克","熟果汁多而皮薄，近程携带选略硬的鲜梨"]],"itin":["从斋堂换车到爨底下村，沿主巷看院门并住在村里","清晨从村内走到对面开放观景处，午后逛灵水举人村","从斋堂沿京西公路回城，顺路参观潭柘寺再返回市区"]},{"no":24,"id":"c024","provId":"SX","provName":"山西","city":"运城","landmark":"永乐宫壁画","code":"YCU","py":"YUNCHENG","hasAirport":true,"trainStation":"运城北站","season":"4至5月或9至10月","reason":"永乐宫壁画在整面殿墙上铺开繁密人物，配上解州关帝庙和运城盐湖，三天就能看见河东的几层面貌。","specs":[["闻喜煮饼","约¥30/盒","外面裹芝麻，里面甜润软糯，切小块配热茶"],["稷山板枣","约¥28/500克","枣肉厚而有嚼劲，挑干枣小包装随身带很方便"]],"itin":["抵运城北站后先看盐湖，下午往西到解州关帝庙并住附近","从解州走芮城方向，细看永乐宫壁画再访广仁王庙公开区","从市区去运城博物馆了解河东文物，午后回运城北站"]},{"no":25,"id":"c025","provId":"SX","provName":"山西","city":"浑源","landmark":"悬空寺","code":"DAT","py":"HUNYUAN","hasAirport":true,"trainStation":"大同南站","season":"4至5月或9至10月","reason":"恒山峡谷把悬空寺的木构托在岩壁之上，回到浑源老城，又能看到古州署和佛寺怎样隐在寻常街巷。","specs":[["浑源凉粉","约¥12/碗","粉条清凉滑爽，醋汁与辣椒油让小吃格外开胃"],["恒山黄芪","约¥38/250克","干片纹理清楚，购买时优先挑产地标识完整产品"]],"itin":["从大同南站转车到浑源，走古州署与永安寺周边老街","清早去悬空寺按预约时段参观，再走北岳恒山开放线","在浑源县城尝碗凉粉，沿返程公路到大同南站乘车"]},{"no":26,"id":"c026","provId":"SX","provName":"山西","city":"代县","landmark":"雁门关","code":"WUT","py":"DAIXIAN","hasAirport":true,"trainStation":"代县站","season":"4至5月或9至10月","reason":"走进雁门关能一眼看见山势怎样收束成隘口，回到代县古城，还能从鼓楼和砖塔接着看边塞的另一面。","specs":[["代县黄酒","约¥35/瓶","酒体带谷物甜香，天气凉时温一温更能闻到香气"],["代县酥梨","约¥24/盒","鲜梨清脆多汁，买略硬的果子适合近途携带"]],"itin":["到代县古城走边靖楼和城内老街，晚饭尝当地黄酒","从代县古城出发到雁门关，沿开放的关城步道看长城","回城参观阿育王塔所在古建，再留时间去代县站乘车"]},{"no":27,"id":"c027","provId":"SX","provName":"山西","city":"应县","landmark":"应县木塔","code":"DAT","py":"YINGXIAN","hasAirport":true,"trainStation":"应县西站","season":"4至5月或9至10月","reason":"应县木塔的斗拱从底层一直排到檐顶，站在院子不同角度看轮廓，就能感受到全木建筑的层次和尺度。","specs":[["应县紫皮大蒜","约¥15/500克","蒜瓣饱满辛香，捣成蒜泥很适合配当地面食"],["应县凉粉","约¥12/碗","凉粉柔滑爽口，吃时淋陈醋和辣椒油更开胃"]],"itin":["抵应县西站后转车到县城看木塔，从院中辨认各层斗拱","在木塔街区继续逛净土寺，抬头看殿内精细的藻井","从应县去朔州老城参观崇福寺，再从朔州市区离开"]},{"no":28,"id":"c028","provId":"SX","provName":"山西","city":"长治/高平/晋城","landmark":"铁佛寺+玉皇庙","code":"CIH","py":"CHANGZHIGAOPINGJINCHENG","hasAirport":true,"trainStation":"高平东站","season":"4至5月或9至10月","reason":"铁佛寺的塑像神态各异，玉皇庙的彩塑又是另一种手法，并着看能体会晋东南匠人怎样用泥塑讲故事。","specs":[["高平十大碗礼盒","约¥98/盒","成品礼盒便于带走，按标签加热便能尝到宴席味"],["沁州黄小米","约¥28/500克","米粒细小金黄，慢火煮粥会浮起绵密的米油"]],"itin":["抵长治东站后去潞州上党门和观音堂，晚上住潞州区","从长治南下高平铁佛寺，按开放名额参观后转晋城住宿","到晋城府城玉皇庙看彩塑，顺访青莲寺后由晋城东离开"]},{"no":29,"id":"c029","provId":"SN","provName":"陕西","city":"汉中","landmark":"龙头山","code":"HZG","py":"HANZHONG","hasAirport":true,"trainStation":"汉中站","season":"5至6月或9至10月","reason":"龙头山栈道把汉中南面的峰谷展开，雾散时能看见几层远山，回到盆地又有汉中面皮和老城街巷。","specs":[["汉中面皮","约¥16/袋","米皮口感柔韧，拌上红油、醋和豆芽才更像当地"],["汉中仙毫","约¥78/50克","嫩芽显毫，冲出清鲜栗香，水略凉一点更耐泡"]],"itin":["抵汉中站后去古汉台和拜将坛，傍晚在城区吃面皮","从市区去南郑龙头山，乘索道后沿栈道看峰谷再返城","沿汉江西行至勉县武侯祠和武侯墓，返程从汉中站走"]},{"no":30,"id":"c030","provId":"SN","provName":"陕西","city":"宝鸡","landmark":"法门寺","code":"XIY","py":"BAOJI","hasAirport":true,"trainStation":"宝鸡南站","season":"4至5月或9至10月","reason":"扶风法门寺将唐代地宫的故事保存在关中平原，宝鸡城里的青铜器又把同一片土地的历史推向更早。","specs":[["西凤酒","约¥65/瓶","凤香型酒有粮香和干爽尾调，小瓶装适合尝鲜"],["岐山臊子面礼盒","约¥36/盒","酸香臊子配细韧面条，照标签煮拌容易还原风味"]],"itin":["到宝鸡南站后去中华石鼓园和青铜器博物院看铭文","从市区东行到扶风法门寺，参观博物馆和唐塔地宫区","回宝鸡市区去金台观与老街，午后返回宝鸡南站乘车"]},{"no":31,"id":"c031","provId":"SN","provName":"陕西","city":"延安","landmark":"南泥湾","code":"ENY","py":"YANAN","hasAirport":true,"trainStation":"延安站","season":"4至5月或9至10月","reason":"南泥湾的田地与坡地相连，走过旧址再回延安看窑洞展陈，可以把陕北地形和当地历史一起读。","specs":[["延安小米","约¥18/500克","米香温和，熬到开花便能煮出稠滑的小米粥"],["洛川苹果","约¥35/箱","脆甜带一点清酸，买小箱装较容易带回家分享"]],"itin":["抵延安站后逛延安革命纪念馆和王家坪，晚上住城区","从延安城区南下走南泥湾展陈和田园栈道，下午回城","逛杨家岭与枣园革命旧址，留出回延安站乘车的时间"]},{"no":32,"id":"c032","provId":"GS","provName":"甘肃","city":"张掖","landmark":"七彩丹霞","code":"YZY","py":"ZHANGYE","hasAirport":true,"trainStation":"张掖西站","season":"6至9月看丹霞层色","reason":"七彩丹霞的岩层像一条条叠起的色带，下午的侧光能把纹理照出来，换一座观景台又是另一幅山形。","specs":[["张掖红提","约¥28/盒","熟果脆甜果粒紧实，近途挑小盒鲜果容易携带"],["张掖小米","约¥16/500克","河西小米粒细，用砂锅煮到开花有淡淡谷物香"]],"itin":["抵张掖西站后去大佛寺，晚上在甘州老街吃当地面食","从城区去七彩丹霞，跟景区接驳依次看各观景台","早起去肃南冰沟丹霞看砂岩峰柱，下午回张掖西站"]},{"no":33,"id":"c033","provId":"GS","provName":"甘肃","city":"甘南","landmark":"扎尕那","code":"GXH","py":"GANNAN","hasAirport":true,"trainStation":"兰州西站","season":"6至9月游扎尕那","reason":"扎尕那的山崖围住几个小村，清早的光先落在石峰后落到屋顶，从村里往高处走最好看清这个格局。","specs":[["甘南牦牛肉干","约¥58/250克","干肉耐嚼带肉香，选小袋分装在山路上更方便"],["甘南蕨麻","约¥32/250克","根块微甜而粉糯，洗净后和米同煮就有朴素甜味"]],"itin":["由陇南站走宕昌与迭部方向进扎尕那，抵村后先休整","从村里走仙女滩开放步道，午后去业日村附近看村落","早到达日观景台看群峰，退房后经迭部原路返陇南"]},{"no":34,"id":"c034","provId":"GS","provName":"甘肃","city":"天水","landmark":"麦积山石窟","code":"THQ","py":"TIANSHUI","hasAirport":true,"trainStation":"天水南站","season":"4至5月或9至10月","reason":"麦积山的石窟沿崖壁一层层展开，近看塑像都有自己的神态，回城可接着逛伏羲庙和秦州老街。","specs":[["秦安花椒","约¥36/100克","辣麻里带一点柑橘香，炒菜做汤只要少量就足够"],["天水花牛苹果","约¥35/箱","果肉香甜细软，偏爱松脆口感可挑颜色略浅的"]],"itin":["到天水南站后转秦州，走伏羲庙和天水古城一带","从秦州去麦积山石窟，按开放栈道参观后住麦积区","早上逛麦积区仙人崖开放步道，午后转回天水南站"]},{"no":35,"id":"c035","provId":"GS","provName":"甘肃","city":"武威","landmark":"天梯山石窟","code":"LHW","py":"WUWEI","hasAirport":true,"trainStation":"武威东站","season":"4至5月或9至10月","reason":"天梯山石窟的大佛面朝山间水库，回武威城内看雷台和文庙，正好从一处崖壁接着读河西走廊。","specs":[["凉州熏醋","约¥20/瓶","陈醋酸香沉而带烟熏味，拌面皮时放一小勺就足"],["武威凉州面皮","约¥18/袋","面皮扎实筋道，配韭菜和醋辣汁能吃出当地口味"]],"itin":["抵武威东站后去雷台汉墓和雷台公园，晚上住凉州","从市区南行去天梯山石窟，看大佛和黄羊河水库","返武威城区参观文庙与西夏博物馆，再到武威东站"]},{"no":36,"id":"c036","provId":"QH","provName":"青海","city":"茫崖","landmark":"翡翠湖","code":"HTT","py":"MANGYAI","hasAirport":true,"trainStation":"茫崖站","season":"5至9月看盐湖色","reason":"茫崖翡翠湖的盐池深浅不一，北面的冷湖又换了种荒漠地貌，两处都留着柴达木的开阔底色。","specs":[["柴达木红枸杞","约¥36/250克","果味温和而少杂质，选写明具体产地的干果小袋"],["柴达木黑枸杞","约¥55/100克","干果泡开有淡淡果香，拿来配温水即可出色"]],"itin":["抵茫崖站后到花土沟镇补给，傍晚确认翡翠湖开放情况","从花土沟到茫崖翡翠湖，在开放栈道和指定观景处看盐池","走花土沟至冷湖镇公路远看戈壁，到冷湖老街后按车程返程"]},{"no":37,"id":"c037","provId":"QH","provName":"青海","city":"祁连县","landmark":"卓尔山","code":"HBQ","py":"QILIANXIAN","hasAirport":true,"trainStation":"门源站","season":"6至9月看草甸雪峰","reason":"从卓尔山望出去，丹霞、草甸和远雪峰排在同一条视线上，祁连县城边上就能找到开阔的观景机会。","specs":[["祁连黄菇","约¥68/100克","干菇香味浓，泡发后与羊肉同炖能吸进汤汁"],["祁连牦牛酸奶","约¥12/碗","酸味直接而奶香厚，拌少量白糖是常见吃法"]],"itin":["由门源站转车经峨堡到祁连县城，傍晚沿八宝河散步","清晨到卓尔山按步道看山脊和丹霞，午后回县城歇脚","从县城去阿咪东索景区开放区域看草甸，再返回县城"]},{"no":38,"id":"c038","provId":"QH","provName":"青海","city":"果洛","landmark":"年宝玉则","code":"GMQ","py":"GUOLUO","hasAirport":true,"trainStation":"西宁站","season":"6至9月走果洛草原","reason":"年宝玉则的高山湖群留在画中，景区关闭期间，可到果洛玛沁远观阿尼玛卿雪山和黄河河谷。","specs":[["果洛牦牛肉干","约¥60/250克","风干后肉香厚而耐嚼，适合选轻便的独立小包装"],["果洛牦牛酸奶","约¥12/碗","奶味厚实酸度明显，加一点白糖便能平衡酸味"]],"itin":["到玛沁大武镇后在城区缓走，逛格萨尔文化相关展陈","预约当地车辆走阿尼玛卿外围公路，在合法停车点远观雪峰","从大武镇往拉加镇看黄河河谷和拉加寺，晚上回镇住宿"]},{"no":39,"id":"c039","provId":"QH","provName":"青海","city":"德令哈","landmark":"托素湖","code":"HXD","py":"DELINGHA","hasAirport":true,"trainStation":"德令哈站","season":"6至9月游高原小城","reason":"托素湖所在的双湖湿地以保护为主，行程可在巴音河沿岸和柯鲁柯镇认识柴达木的风土。","specs":[["德令哈红枸杞","约¥39/250克","青海产干果颗粒饱满，抓少量放热水里就能泡开"],["德令哈藜麦","约¥30/500克","用清水先淘洗再加米蒸，煮开能尝到淡淡谷物香"]],"itin":["抵德令哈站后走巴音河岸和海子诗歌陈列馆一带","从德令哈到柯鲁柯镇参观《生命树》取景地，下午回市区","参观德令哈天文科普馆的开放展区，午后回德令哈站"]},{"no":40,"id":"c040","provId":"NX","provName":"宁夏","city":"中卫","landmark":"沙坡头","code":"ZHY","py":"ZHONGWEI","hasAirport":true,"trainStation":"中卫南站","season":"4至6月或9至10月","reason":"沙坡头把黄河和腾格里沙漠摆在一道坡上，沿着河岸走再登上沙丘，就能体会中卫最鲜明的地势变化。","specs":[["中卫硒砂瓜","约¥35/个","沙地长成的熟瓜水甜，近途买小个头更容易携带"],["中卫枸杞","约¥38/250克","干果甜香柔和，可泡水也可炖汤，选密封小袋"]],"itin":["到中卫南站后走城区高庙和老街，傍晚沿黄河步道散步","从市区去沙坡头，先看黄河区再按接驳去沙漠区","从市区向南游黄河宿集周边开放地段，午后回中卫南站"]},{"no":41,"id":"c041","provId":"NX","provName":"宁夏","city":"贺兰山","landmark":"贺兰山岩画","code":"INC","py":"HELANSHAN","hasAirport":true,"trainStation":"银川站","season":"4至6月或9至10月","reason":"贺兰山东麓的岩画把动物和人脸留在石壁上，从岩画景区到山口再到山前平原，能看清宁夏的地势。","specs":[["贺兰山东麓葡萄酒","约¥138/瓶","选本地酒庄的小瓶干红，能尝到浆果和轻微香料香"],["宁夏红枸杞","约¥38/250克","干果有温和甜味，配热茶或放进清炖汤都合适"]],"itin":["抵银川站后先逛宁夏博物馆，了解接下来所见的山地岩画","从银川往西到贺兰山岩画，沿开放步道看石刻与沟谷","到贺兰山国家森林公园游开放山路，下午回银川站"]},{"no":42,"id":"c042","provId":"XJ","provName":"新疆","city":"伊犁","landmark":"那拉提草原","code":"YIN","py":"YILI","hasAirport":true,"trainStation":"伊宁站","season":"6至8月看草原花","reason":"那拉提空中草原在河谷上方展开，坡地连着雪山和云杉林，换到河谷线路便能看见伊犁更柔和的一面。","specs":[["伊犁薰衣草香包","约¥22/个","干花香初闻清晰，选不额外添加香精的小布包"],["伊犁马奶子葡萄","约¥28/盒","果粒细长，熟时特别清甜，带回家宜用硬盒防碰"]],"itin":["由伊宁站经新源县转到那拉提镇，傍晚沿巩乃斯河散步","进那拉提景区先走空中草原线，留时间在指定区域步行","从那拉提镇走河谷草原游线，午后回新源县城乘车"]},{"no":43,"id":"c043","provId":"XJ","provName":"新疆","city":"喀什","landmark":"老城","code":"KHG","py":"KASHI","hasAirport":true,"trainStation":"喀什站","season":"4至6月或9至10月","reason":"喀什老城最耐看的是巷子里的门窗和转角，清早从老茶馆走到傍晚巴扎，一路都有活生生的城市细节。","specs":[["喀什馕","约¥10/个","刚出炉有浓面香，选薄一点的更酥也更易携带"],["喀什巴旦木","约¥38/250克","烘烤后果仁香脆，挑无盐的原味小包方便携带"]],"itin":["到喀什站后进老城东区，沿巷子走到艾提尕尔广场","从老城百年茶馆一带逛到手工街，午后去香妃园","早逛东巴扎看干果和香料，吃完午饭回喀什站"]},{"no":44,"id":"c044","provId":"XJ","provName":"新疆","city":"塔县","landmark":"白沙湖","code":"HQL","py":"TAXIAN","hasAirport":true,"trainStation":"喀什站","season":"5至9月游帕米尔","reason":"沿帕米尔公路先看阿克陶白沙湖，再到塔县石头城看高原湿地，一路风景随海拔和光线改变得很明显。","specs":[["塔县牦牛肉干","约¥65/250克","肉质紧实有嚼劲，买小袋装适合高原旅途补给"],["塔吉克刺绣","约¥60/件","几何纹样的色彩饱满，挑一件小布包方便携带"]],"itin":["在喀什办好边防通行证件后出发，经阿克陶白沙湖到塔县","在塔县适应海拔后游石头城，走金草滩开放栈道看湿地","从塔县原路北返，按道路和天气情况顺停喀拉库勒湖"]},{"no":45,"id":"c045","provId":"XJ","provName":"新疆","city":"巴里坤","landmark":"巴里坤湖","code":"DHH","py":"BALIKUN","hasAirport":true,"trainStation":"哈密站","season":"6至9月看湖草原","reason":"巴里坤湖边的草甸与天山北麓相接，走完开阔的水岸回古城看土墙，能看出这里从草原到边塞的过渡。","specs":[["巴里坤羊肉","约¥68/500克","本地餐馆常用来清炖或烤制，尝得到较足的肉香"],["巴里坤奶疙瘩","约¥35/250克","奶味结实，微酸带咸，掰小块配热茶是常见吃法"]],"itin":["由哈密北上到巴里坤县城，沿清代粮仓和古城一带散步","从县城到巴里坤湖，按开放路线看湖岸与草原牧场","从巴里坤下山返哈密，沿途看东天山北麓后回哈密站"]},{"no":46,"id":"c046","provId":"SH","provName":"上海","city":"崇明岛","landmark":"东滩湿地","code":"PVG","py":"CHONGMINGDAO","hasAirport":true,"trainStation":"上海站","season":"10至11月看候鸟","reason":"东滩的芦苇丛与潮滩在长江口铺开，沿崇明岛从东到西走一趟，能看到城市边缘不同形态的湿地。","specs":[["崇明糕","约¥25/盒","糯米蒸糕软实微甜，切片加热后枣香更明显"],["崇明金瓜","约¥24/个","蒸煮后可划出细丝，凉拌时口感爽脆又轻甜"]],"itin":["由上海市区进崇明陈家镇，去东滩湿地公园看芦苇","从陈家镇去东平国家森林公园走林间道，夜宿城桥","从城桥往西沙明珠湖景区看湿地，再经城桥返上海"]},{"no":47,"id":"c047","provId":"JS","provName":"江苏","city":"溧阳","landmark":"南山竹海","code":"NKG","py":"LIYANG","hasAirport":true,"trainStation":"溧阳站","season":"4至5月或9至10月","reason":"南山竹海的山坡被竹梢层层盖住，沿步道走一段再去天目湖看水，溧阳两处代表风景就能接起来。","specs":[["天目湖白茶","约¥78/50克","低温冲泡能保留鲜爽回甘，选春茶小包试味"],["溧阳扎肝","约¥35/盒","豆干等食材用肠衣缠好卤制，咸鲜浓郁适合切片"]],"itin":["抵溧阳站后去天目湖山水园，沿湖走走并住湖边","从天目湖去南山竹海，按开放线路经静湖走到寿星广场","早上到李家园村沿竹林散步，午后直接回溧阳站"]},{"no":48,"id":"c048","provId":"JS","provName":"江苏","city":"苏州","landmark":"小园林（艺圃/耦园）","code":"WUX","py":"SUZHOU","hasAirport":true,"trainStation":"苏州站","season":"3至5月或9至11月","reason":"苏州小园林从一扇窗里能看见好几层景，艺圃与耦园各有格局，适合搭配古城的寻常巷子慢慢走。","specs":[["苏州松子糖","约¥25/250克","松仁带烘香，糖体酥脆，搭清茶更容易吃出香味"],["苏绣小件","约¥90/件","小绣片能看见丝线的反光和细密针脚，便于携带"]],"itin":["到苏州站后走阊门与山塘街，再沿文衙弄去艺圃","从平江路步行到耦园看水门，下午转去双塔周边","早起逛苏州博物馆预约场次，再沿东北街回苏州站"]},{"no":49,"id":"c049","provId":"JS","provName":"江苏","city":"扬州","landmark":"瘦西湖","code":"YTY","py":"YANGZHOU","hasAirport":true,"trainStation":"扬州东站","season":"3至5月赏湖边花","reason":"瘦西湖沿水把亭桥和春花串起来，回到老城还能逛两座盐商园林，扬州最适合把景留在步行的速度里。","specs":[["扬州牛皮糖","约¥18/250克","芝麻香显而不腻，挑单粒包装分给同行的人"],["扬州狮子头","约¥35/盒","肥瘦碎肉手工成团，配清汤加热更能尝到肉香"]],"itin":["到扬州东站后进老城看个园，傍晚逛东关街巷","从瘦西湖南门入园沿水走到北门，顺访大明寺","逛何园与皮市街，再到附近吃一顿淮扬午饭离开"]},{"no":50,"id":"c050","provId":"ZJ","provName":"浙江","city":"丽水","landmark":"云和梯田","code":"LIJ","py":"LISHUI","hasAirport":true,"trainStation":"丽水站","season":"5至6月或9至10月","reason":"云和梯田把一整面山坡分成弯曲水线，初夏看倒影、秋天看稻色，旁边的古村还留着依山而居的样子。","specs":[["丽水香菇","约¥45/250克","干菇泡水后香味浓，和鸡肉一起焖煮特别合适"],["云和雪梨","约¥35/箱","果汁多而甜味清爽，近程买小箱比较容易带"]],"itin":["从丽水站前往古堰画乡，走完瓯江岸后到云和县城住","清晨到云和梯田九曲云环看层田，再游白银谷古村","从云和返丽水，留半天逛丽水市博物馆后再乘车"]},{"no":51,"id":"c051","provId":"ZJ","provName":"浙江","city":"舟山","landmark":"东极岛","code":"HSN","py":"ZHOUSHAN","hasAirport":true,"trainStation":"宁波站","season":"5至6月或9至10月","reason":"东极岛的石屋顺着海风往坡上挤，码头之外是开阔的蓝色水面，适合留出机动时间等船和天气。","specs":[["舟山带鱼","约¥48/500克","近海带鱼细长鲜嫩，选择有完整冷链的小包装"],["舟山鱿鱼干","约¥38/250克","干货有海味和韧劲，水发后与青椒快炒很鲜"]],"itin":["由宁波转车到舟山沈家门，住在半升洞客运码头附近","从沈家门半升洞按船期赴庙子湖，沿岛内开放步道观海","早上在庙子湖石屋间转一圈，凭返程船票回沈家门"]},{"no":52,"id":"c052","provId":"ZJ","provName":"浙江","city":"南浔","landmark":"南浔古镇","code":"SHA","py":"NANXUN","hasAirport":true,"trainStation":"湖州南浔站","season":"3至5月或9至11月","reason":"南浔把江南水巷和近代丝商宅院留在同一条河边，走过小莲庄再到百间楼，会发现古镇还有两种尺度。","specs":[["善琏湖笔","约¥38/支","笔锋有弹性，初学可从兼毫小楷笔挑一支试手"],["南浔定胜糕","约¥18/盒","米粉轻软带豆沙甜味，趁热茶一起吃更清香"]],"itin":["抵湖州南浔站后先去小莲庄和嘉业堂藏书楼看园林","由刘氏梯号走到张石铭旧宅，傍晚去百间楼坐坐","清早沿百间楼河廊再走一遍，午饭后回湖州南浔站"]},{"no":53,"id":"c053","provId":"ZJ","provName":"浙江","city":"衢州廿八都","landmark":"廿八都古镇","code":"JUZ","py":"QUZHOUNIANBADU","hasAirport":true,"trainStation":"江山站","season":"3至5月或9至11月","reason":"廿八都藏在浙闽赣交界的山道里，一条街上能看见不同式样的门楼，早晨尤其适合顺溪走完全镇。","specs":[["廿八都豆腐干","约¥24/250克","卤香透进豆干里，切薄片拌葱油有更好的嚼劲"],["江山蜂蜜","约¥48/500克","闻起来有淡花香，选标明蜜源与产地的小罐"]],"itin":["从江山站下车先赴江郎山，走开放线路后在附近住宿","从江郎山南下廿八都，沿溪走古街与文昌宫片区","早上再看枫溪两岸，按车程经江山城区回江山站"]},{"no":54,"id":"c054","provId":"AH","provName":"安徽","city":"歙县/黟县/绩溪","landmark":"宏村+龙川","code":"TXN","py":"SHEXIANYIXIANJIXI","hasAirport":true,"trainStation":"歙县北站","season":"3至4月或10至11月","reason":"宏村水系、歙县城门和绩溪宗祠各有风貌，把三处连起来，能看清徽州古建的多种营造方式。","specs":[["黄山毛峰","约¥85/50克","茶叶泡出鲜香和浅绿汤色，用稍凉的水更顺口"],["绩溪挞馃","约¥18/袋","薄皮烙香，常见梅干菜或笋干馅，趁热口感好"]],"itin":["从黟县东站转车去宏村，走南湖和月沼一线看水系","由宏村去歙县徽州古城，午后逛许国石坊和斗山街","从歙县北乘车赴绩溪游龙川，返程由绩溪北站离开"]},{"no":55,"id":"c055","provId":"AH","provName":"安徽","city":"宁国","landmark":"储家滩","code":"WHA","py":"NINGGUO","hasAirport":true,"trainStation":"宁国南站","season":"4至5月或9至11月","reason":"储家滩的水湾倒映青龙乡的山坡，沿皖南川藏线只取宁国段来走，就能多留时间看水景和山村。","specs":[["宁国山核桃","约¥48/250克","薄壳果带烘烤甜香，原味更容易吃到坚果香气"],["宁国笋干","约¥45/250克","干笋泡发后韧嫩，用来焖猪肉很容易吸进汤汁"]],"itin":["到宁国南站后赴青龙乡，傍晚沿储家滩岸边看倒影","从储家滩至方塘走皖南川藏线宁国段，午后回青龙","清早在储家滩再走一圈，返城逛河沥老街后乘车"]},{"no":56,"id":"c056","provId":"FJ","provName":"福建","city":"霞浦","landmark":"杨家溪","code":"FOC","py":"XIAPU","hasAirport":true,"trainStation":"霞浦站","season":"9至11月看滩涂","reason":"霞浦的滩涂会随着潮水露出曲线与竹排，挑一两个湾区耐心等光，比在许多机位之间赶路更有收获。","specs":[["霞浦紫菜","约¥35/100克","淡烤后海味鲜，撕碎放汤里没多久就能泡开"],["霞浦海带苗","约¥22/250克","叶片薄嫩，洗开盐分后用蒜和醋凉拌最顺口"]],"itin":["到霞浦先选北岐公开观景处，按当日潮水看滩面","从县城北上杨家溪，走榕枫公园再到三沙镇落脚","去东壁村沿开放海岸步道看海，午后返回霞浦站"]},{"no":57,"id":"c057","provId":"FJ","provName":"福建","city":"平潭","landmark":"坛南湾","code":"FOC","py":"PINGTAN","hasAirport":true,"trainStation":"平潭站","season":"4至6月或9至10月","reason":"坛南湾沙滩顺着海岸舒展，北线则有石厝和风车田，分两天走能体会平潭岛两侧的海风和光线。","specs":[["平潭时来运转","约¥18/份","地瓜粉团包进海鲜和蔬菜，蒸熟后软糯带鲜"],["平潭丁香鱼干","约¥36/250克","小鱼晒干仍有鲜味，用蒜和辣椒炒一盘很下饭"]],"itin":["到平潭站后去龙王头海滨，沿开放岸线散步看海","从县城南下坛南湾，沿湾区开放沙滩走到田美澳一带","走平潭北部生态廊道和北港村，午后直接回平潭站"]},{"no":58,"id":"c058","provId":"FJ","provName":"福建","city":"福州","landmark":"三坊七巷","code":"FOC","py":"FUZHOU","hasAirport":true,"trainStation":"福州站","season":"3至5月或10至12月","reason":"三坊七巷里的白墙与马鞍墙把街巷围得很安静，出巷后看闽江和烟台山，又换成了近代港城的面貌。","specs":[["福州茉莉花茶","约¥58/50克","茶汤清亮带花香，选写明窨制工艺的小罐试饮"],["福州鱼丸","约¥36/500克","鱼糜外皮弹韧，咬开有肉汁，冷链带回煮汤"]],"itin":["从福州站进三坊七巷，走南后街与几处开放故居","去西湖公园和福建博物院，傍晚转到上下杭看河街","过闽江逛烟台山和仓前老街，留出回福州站车程"]},{"no":59,"id":"c059","provId":"FJ","provName":"福建","city":"漳州","landmark":"东山岛","code":"XMN","py":"ZHANGZHOU","hasAirport":true,"trainStation":"漳州站","season":"4至6月或9至10月","reason":"东山岛一边是铜陵镇的老街和关帝庙，一边是南门湾的渔船与海滩，两种景色走路就能接起来。","specs":[["东山小管干","约¥48/250克","干鱿鱼有自然咸鲜，泡开后用来蒸或煮粥"],["东山芦笋","约¥25/500克","嫩茎清脆略甜，短途买鲜货后清炒即可吃"]],"itin":["由云霄站乘车到东山铜陵镇，傍晚沿南门湾慢走","从铜陵老街走到东山关帝庙，继续游风动石沿海步道","去马銮湾或金銮湾选一处看海，午后回云霄站乘车"]},{"no":60,"id":"c060","provId":"SD","provName":"山东","city":"威海","landmark":"环海路","code":"WEH","py":"WEIHAI","hasAirport":true,"trainStation":"威海站","season":"5至6月或9至10月","reason":"威海环海路沿着松林和海岸起伏，靠近海湾时又有开阔滩面，分段走比从头坐车经过更容易看出变化。","specs":[["威海无花果干","约¥32/250克","晒干后果肉软甜有籽感，适合带走配白茶"],["威海海参","约¥320/50克","干参可慢慢泡发再炖，选写明产地和规格的包装"]],"itin":["到威海站后先沿悦海公园走海岸，傍晚去韩乐坊吃饭","从半月湾沿环海路到猫头山，走开放观景台看海湾","上午按船班到刘公岛参观，回岸后直接去威海站"]},{"no":61,"id":"c061","provId":"SD","provName":"山东","city":"青岛","landmark":"崂山","code":"TAO","py":"QINGDAO","hasAirport":true,"trainStation":"青岛站","season":"5至6月或9至10月","reason":"崂山的石峰、道观和海岸连在一起，一段山路走完便能到海边，正好补上青岛市区海滨的另一面。","specs":[["崂山绿茶","约¥68/50克","茶汤有清爽豆香，水放凉一点再冲更少苦味"],["青岛啤酒","约¥36/六罐","本地常见麦芽香清淡的款式，冰镇配海鲜合适"]],"itin":["从青岛站走栈桥和大学路老街，傍晚转到小青岛附近","去崂山大河东入园乘车看太清一线，傍晚回崂山城区","沿石老人海水浴场走海岸，午后转乘地铁回青岛站"]},{"no":62,"id":"c062","provId":"SD","provName":"山东","city":"烟台","landmark":"长岛","code":"YNT","py":"YANTAI","hasAirport":true,"trainStation":"烟台站","season":"5至6月或9至10月","reason":"长岛的石滩、海崖与潮水变化很明显，在北长山岛住下来，就能避开当天往返赶船的节奏。","specs":[["烟台苹果","约¥38/箱","清脆带果酸，利于运输的小箱装更适合途中提拿"],["长岛海带","约¥28/250克","干海带泡开发厚，适合切丝凉拌或慢炖排骨汤"]],"itin":["到蓬莱站后看蓬莱阁和海岸，住蓬长客港附近","从蓬莱乘船到长岛港，往北长山岛走月牙湾和九丈崖","在岛上走林海景区公开路线，按船期返蓬莱再乘车"]},{"no":63,"id":"c063","provId":"JX","provName":"江西","city":"武功山","landmark":"高山草甸","code":"YIC","py":"WUGONGSHAN","hasAirport":true,"trainStation":"萍乡北站","season":"5至6月或9至10月","reason":"武功山的草甸顺着山脊绵延，云层低时峰线若隐若现，从萍乡入口上山最适合把体力留给草甸一段。","specs":[["萍乡花蝴蝶辣片","约¥18/袋","豆制辣片薄而有韧劲，辣油和香料味都很足"],["萍乡腊肉","约¥55/500克","烟熏香明显，薄切后和笋或青椒同炒很合适"]],"itin":["从萍乡北去武功山石鼓寺游客区，住山脚并确认天气","由登山口按开放线经索道与步道上金顶，体力足再看草甸","清晨看天气选走近处栈道，下山后直接回萍乡北站"]},{"no":64,"id":"c064","provId":"JX","provName":"江西","city":"景德镇","landmark":"古窑民俗博览区","code":"JDZ","py":"JINGDEZHEN","hasAirport":true,"trainStation":"景德镇北站","season":"3至5月或9至11月","reason":"古窑能看烧瓷的窑炉和工序，陶溪川与老城又能接上现代工坊，景德镇三天都是围着泥和火走。","specs":[["景德镇手绘瓷杯","约¥65/只","挑一只釉面平整的小杯，手画线条能看出笔触"],["景德镇瓷茶漏","约¥30/件","器形轻巧实用，选孔眼均匀的款式便于滤茶"]],"itin":["抵景德镇后看中国陶瓷博物馆，傍晚到陶溪川逛工坊","去古窑民俗博览区看窑炉及制瓷工序，下午回城区","走陶阳里和御窑博物馆片区，午后到景德镇北站"]},{"no":65,"id":"c065","provId":"HA","provName":"河南","city":"洛阳","landmark":"龙门石窟","code":"LYA","py":"LUOYANG","hasAirport":true,"trainStation":"洛阳龙门站","season":"4至5月或9至10月","reason":"龙门石窟沿伊河展开，过桥能把两岸洞窟的规模看全，回洛阳城中再逛街巷，古都脉络也接上了。","specs":[["洛阳牡丹饼","约¥30/盒","花香馅夹在酥皮里，配清茶可以压一点甜味"],["洛阳唐三彩工艺品","约¥65/件","小件最能看见三色釉互相流动，挑稳底座好收纳"]],"itin":["到洛阳龙门站后游龙门石窟两岸，傍晚住洛龙区","由洛龙区去洛阳博物馆，下午走隋唐洛阳城遗址区","从洛邑古城步入老城十字街，吃完午饭回龙门站"]},{"no":66,"id":"c066","provId":"HA","provName":"河南","city":"安阳","landmark":"殷墟","code":"HQQ","py":"ANYANG","hasAirport":true,"trainStation":"安阳东站","season":"4至5月或9至10月","reason":"殷墟把甲骨、青铜器与商代墓葬放回同一片遗址，先看展再走遗址，文字背后的时代就有了尺度。","specs":[["道口烧鸡","约¥55/只","卤香透骨且容易撕开，远途宜买有完整标签的包装"],["安阳内黄花生","约¥20/500克","炒过后脆香足，可挑少盐的原味款做旅途零食"]],"itin":["到安阳东站后去中国文字博物馆，傍晚住市区","从市区去殷墟博物馆与宫殿宗庙遗址，分时段参观","在安阳老城逛文峰塔和仓巷街，午后回安阳东站"]},{"no":67,"id":"c067","provId":"HB","provName":"湖北","city":"恩施","landmark":"屏山峡谷","code":"ENH","py":"ENSHI","hasAirport":true,"trainStation":"恩施站","season":"4至6月或9至10月","reason":"屏山峡谷狭窄的岩壁把光收到水面上，从恩施去鹤峰住一晚，赶上好天气更容易看到清透的峡谷水色。","specs":[["鹤峰茶","约¥60/50克","带柔和的栗香和鲜味，短时间冲泡更容易入口"],["恩施腊肉","约¥55/500克","烟香足而肥肉不腻，切片与土豆同炒容易入味"]],"itin":["由恩施站转车到鹤峰容美镇入住，傍晚沿溇水散步","从容美镇去屏山峡谷，按开放线路步行并乘合规游船","从鹤峰回恩施城区，车程允许再游土司城后去车站"]},{"no":68,"id":"c068","provId":"HB","provName":"湖北","city":"秭归","landmark":"三峡大坝","code":"YIH","py":"ZIGUI","hasAirport":true,"trainStation":"宜昌东站","season":"4至5月或9至10月","reason":"在秭归看屈原故里与高峡平湖，再跨到夷陵参观三峡大坝，能从两岸看见库区截然不同的日常与尺度。","specs":[["秭归脐橙","约¥38/箱","果肉甜中带微酸，挑小箱当季鲜果便于拿走"],["秭归丝绵茶","约¥65/50克","茶香轻柔，稍凉的水冲开更容易喝到回甘"]],"itin":["从宜昌东到秭归茅坪，下午参观屈原故里景区","由茅坪到夷陵区三峡大坝游客中心，乘接驳参观坛子岭","在茅坪库岸看水位与码头，顺路买脐橙后回宜昌东"]},{"no":69,"id":"c069","provId":"HN","provName":"湖南","city":"郴州","landmark":"小东江","code":"HCZ","py":"CHENZHOU","hasAirport":true,"trainStation":"郴州西站","season":"5至9月看东江晨雾","reason":"小东江的晨雾常贴着水面，雾散后山色和桥影又慢慢显出来，住在资兴比从市区摸黑赶过去从容得多。","specs":[["资兴东江鱼","约¥35/袋","细鳞小鱼做成香辣鱼干，味鲜带烟火气"],["郴州临武鸭","约¥42/盒","卤鸭肉质紧实，带包装可在回程打开佐饭"]],"itin":["从郴州西去资兴东江湖游客中心附近住下，预留早起时间","清早沿小东江开放栈道看晨雾，日高后再往东江大坝附近","由资兴回郴州，按返程时间走高椅岭开放步道后乘车"]},{"no":70,"id":"c070","provId":"HN","provName":"湖南","city":"凤凰","landmark":"沱江夜景","code":"TEN","py":"FENGHUANG","hasAirport":true,"trainStation":"凤凰古城站","season":"3至5月或9至11月","reason":"入夜后的凤凰吊脚楼被灯光照到沱江里，清晨再沿同一段河岸走一次，会看见更安静的县城日常。","specs":[["凤凰姜糖","约¥20/250克","姜香微辣，糖体硬脆，适合小颗含着慢慢吃"],["凤凰血粑鸭","约¥48/盒","鸭肉和血糯米粑同煮，咸香软糯，复热后适合配饭"]],"itin":["由凤凰古城站去古城入住，沿虹桥和沱江看夜景","清早走北门码头和东门城楼，下午看沈从文故居","去南华山景区开放步道看古城全景，午后回高铁站"]},{"no":71,"id":"c071","provId":"GD","provName":"广东","city":"南澳岛","landmark":"环岛公路","code":"SWA","py":"NANAODAO","hasAirport":true,"trainStation":"汕头站","season":"4至5月或9至11月","reason":"南澳岛的公路顺着海湾和山脚转弯，从灯塔开到青澳湾能看几种岸线，留一晚才好等到安静的清晨。","specs":[["南澳紫菜","约¥38/100克","薄片海香清鲜，不用多放盐就能煮成一碗汤"],["南澳牡蛎干","约¥55/250克","晒干后鲜味集中，泡洗后煲粥能把海味带出来"]],"itin":["从汕头站跨南澳大桥进岛，走长山尾灯塔后住后宅","沿岛公路向东去总兵府和青澳湾，按开放区域走沙滩","清早在青澳湾看海，沿北岸返程经后宅回汕头站"]},{"no":72,"id":"c072","provId":"GD","provName":"广东","city":"湛江","landmark":"硇洲岛","code":"ZHA","py":"ZHANJIANG","hasAirport":true,"trainStation":"湛江西站","season":"10至12月海岛游","reason":"硇洲岛的黑色火山岩一直伸到水里，灯塔则立在岛上高处，从湛江城出发能把港湾和海岛放进同一程。","specs":[["湛江虾干","约¥58/250克","晒虾咸鲜集中，泡一泡和冬瓜煮汤尤其合适"],["徐闻菠萝","约¥28/箱","果肉甜而果香亮，短途买小果或净包装更方便"]],"itin":["抵湛江西站后看赤坎老街和金沙湾，傍晚住湛江市区","从市区到东海岛码头按船班上硇洲，游开放岩岸和灯塔外围","从硇洲乘船返东海岛，再回霞山吃海鲜转湛江西站"]},{"no":73,"id":"c073","provId":"GD","provName":"广东","city":"潮州/汕头","landmark":"牌坊街","code":"SWA","py":"CHAOZHOUSHANTOU","hasAirport":true,"trainStation":"潮汕站","season":"10至12月逛古城","reason":"潮州牌坊街走几步就能转入旧巷，第二天去汕头小公园看骑楼，潮汕商埠与古城的街道格局一目了然。","specs":[["潮州凤凰单丛","约¥85/50克","茶香高而回甘明显，用小壶短时间出汤更清爽"],["汕头牛肉丸","约¥45/500克","手打牛丸紧实弹牙，带冷链包装回家就能煮汤"]],"itin":["从潮汕站进潮州古城，走牌坊街、开元寺和广济桥","沿潮州古城东侧看韩江晨景，午后转车至汕头小公园","逛汕头小公园骑楼街区与邮局旧址，午后去汕头站"]},{"no":74,"id":"c074","provId":"GD","provName":"广东","city":"梅州松口","landmark":"松口古镇","code":"MXZ","py":"MEIZHOUSONGKOU","hasAirport":true,"trainStation":"梅州西站","season":"10至12月访古镇","reason":"松口古镇的渡口和骑楼记下客家人下南洋的足迹，从梅州城区沿梅江走，能读到更具体的侨乡史。","specs":[["梅州金柚","约¥32/箱","柚瓣爽口带清香，挑小箱或单果比较容易携带"],["梅州盐焗鸡","约¥55/只","鸡皮咸香肉质紧，复热后原有香味更容易出来"]],"itin":["到梅州西站后逛中国客家博物馆和梅江区老街","从市区沿梅江去松口，走火船码头与移民纪念广场","回梅州时参观桥溪古韵开放民居，再转梅州西站"]},{"no":75,"id":"c075","provId":"GD","provName":"广东","city":"茂名","landmark":"放鸡岛","code":"ZHA","py":"MAOMING","hasAirport":true,"trainStation":"茂名站","season":"10至12月看海岸","reason":"放鸡岛是博贺湾外的海岛地标，岛上游览安排待确认时，可在电白沿岸看渔船、红树林与沙滩。","specs":[["高州荔枝干","约¥35/250克","晒过后清甜转成焦糖香，泡热水也能带出果味"],["茂名化橘红","约¥55/100克","干片有浓柑橘皮香，闻香辨原料产地再选小包"]],"itin":["从茂名站到电白水东，走海堤和红树林公开栈道","到博贺渔港看港湾和渔船，再去浪漫海岸开放沙滩","从水东去中国第一滩开放岸线走一段，午后返茂名站"]},{"no":76,"id":"c076","provId":"GX","provName":"广西","city":"崇左","landmark":"德天瀑布","code":"NNG","py":"CHONGZUO","hasAirport":true,"trainStation":"崇左南站","season":"5至10月看瀑布","reason":"德天瀑布沿归春河岩壁层层展开，旁边的明仕河谷又十分舒缓，住在大新能把两处山水接在一起。","specs":[["大新苦丁茶","约¥38/50克","入口微苦但回甘明显，初泡时放两三片就够"],["崇左龙眼干","约¥32/250克","干桂圆肉韧甜有果香，冲茶或煮糖水都可用"]],"itin":["从崇左南站去大新明仕田园附近住下，沿明仕河散步","从明仕前往德天跨国瀑布，按开放栈道看瀑布和归春河","从大新回崇左市区，游太平古城后转崇左南站"]},{"no":77,"id":"c077","provId":"GX","provName":"广西","city":"北海","landmark":"涠洲岛","code":"BHY","py":"BEIHAI","hasAirport":true,"trainStation":"北海站","season":"4至5月或10至11月","reason":"涠洲岛的玄武岩和珊瑚石建筑都留着海岛来历，留半天沿海岸走，便能看见岩层和潮水的细微变化。","specs":[["北海沙虫干","约¥95/100克","海味鲜而不冲，刷洗后用来煲一锅粥最显风味"],["北海珍珠饰品","约¥120/件","小颗形态各有差别，购买时看质量标签和珠面"]],"itin":["抵北海站后走北海老街与银滩，住到国际客运港附近","从客运港乘船到涠洲岛，走鳄鱼山开放步道看火山岩","上午去盛塘天主教堂和村巷，按船班返北海客运港"]},{"no":78,"id":"c078","provId":"HI","provName":"海南","city":"文昌","landmark":"铜鼓岭","code":"HAK","py":"WENCHANG","hasAirport":true,"trainStation":"文昌站","season":"11至3月走海岸","reason":"铜鼓岭上能看见月亮湾的弧线，山下的石头公园却是粗粝岩岸，文昌的海从山上山下看都不同。","specs":[["文昌鸡","约¥65/只","鸡皮薄而肉香细，白切会比重口调味更能尝出特点"],["文昌椰子糖","约¥20/250克","咬开有浓椰香和微微焦糖味，小袋装好分送"]],"itin":["到文昌站后转龙楼镇，傍晚在石头公园开放岸线看海","从龙楼上铜鼓岭观月亮湾，下午沿铜鼓岭景区游览","由龙楼返文昌，经东郊椰林开放区后到文昌站"]},{"no":79,"id":"c079","provId":"HI","provName":"海南","city":"万宁","landmark":"日月湾","code":"SYX","py":"WANNING","hasAirport":true,"trainStation":"万宁站","season":"11至3月宜观浪","reason":"日月湾的长浪和沿岸椰林分开了海与陆，往北到石梅湾又换成安静沙滩，两段海岸适合按风浪安排。","specs":[["兴隆咖啡","约¥55/250克","深焙豆有坚果与焦糖香，选写明兴隆产地的包装"],["和乐蟹","约¥90/只","肉肥时带蟹膏，本地餐馆清蒸最容易尝出鲜甜"]],"itin":["由神州站转日月湾，沿公开海岸步道观察当日风浪","从日月湾赴石梅湾，沿石梅湾公开海岸走到观景平台","由石梅湾转兴隆喝本地咖啡，午饭后回神州站"]},{"no":80,"id":"c080","provId":"YN","provName":"云南","city":"沙溪","landmark":"寺登街","code":"DLU","py":"SHAXI","hasAirport":true,"trainStation":"大理站","season":"3至5月或9至11月","reason":"寺登街的戏台、石桥和马店留着古道集市的尺度，清早沿黑潓江走几步，古镇外就是田地与山影。","specs":[["剑川白族布扎","约¥38/件","彩布缝出的动物小件轻巧，能看见当地民间配色"],["剑川松茸干片","约¥78/50克","干片留有菌香，泡开取少量和鸡肉一起焖最合适"]],"itin":["抵大理站后转汽车客运北站，经剑川接驳到沙溪古镇","清早过玉津桥走黑潓江河岸，下午看古镇开放马店","从沙溪赴石宝山看开放石窟线路，走完回剑川县城"]},{"no":81,"id":"c081","provId":"YN","provName":"云南","city":"建水","landmark":"朱家花园","code":"KMG","py":"JIANSHUI","hasAirport":true,"trainStation":"建水站","season":"3至5月或10至11月","reason":"朱家花园把院落一进进铺开，园外就是建水的老井、城楼和豆腐铺，古建筑和日常过得很近。","specs":[["建水紫陶杯","约¥88/只","无釉磨光的表面手感细，选小杯更容易随行带走"],["建水烧豆腐","约¥20/盒","烤后薄皮略焦，豆香明显，蘸当地辣椒面最好吃"]],"itin":["到建水站后逛朝阳楼和朱家花园，住在古城街区","从临安站乘观光小火车，按班次走双龙桥和团山民居","逛西门大板井和豆腐作坊，午饭后去建水站乘车"]},{"no":82,"id":"c082","provId":"YN","provName":"云南","city":"普者黑","landmark":"荷花田","code":"WNH","py":"PUZHEHEI","hasAirport":true,"trainStation":"普者黑站","season":"6至8月看满塘荷花","reason":"普者黑的荷塘把喀斯特小山分隔成一座座绿岛，清晨从青龙山看出去，能看清水网如何围住几处村子。","specs":[["丘北辣椒","约¥28/250克","干椒香里有轻微果甜，磨碎后用来做蘸水很香"],["普者黑藕粉","约¥32/袋","少量冷水调开再冲热水，能泡出清淡绵稠口感"]],"itin":["到普者黑站后去普者黑村入住，傍晚走塘边开放步道","早走青龙山开放步道看湖塘，再按班次乘景区游船","从普者黑村游仙人洞村公开水岸，午后回普者黑站"]},{"no":83,"id":"c083","provId":"YN","provName":"云南","city":"元阳","landmark":"哈尼梯田","code":"KMG","py":"YUANYANG","hasAirport":true,"trainStation":"建水站","season":"12至2月赏水田","reason":"水还留在田里时，元阳的哈尼梯田会把天空分成无数小片，早晚的色温变化就是住进山里的理由。","specs":[["元阳梯田红米","约¥22/500克","米皮微韧带谷香，与白米混合煮更容易入口"],["元阳梯田鱼","约¥48/份","稻田里养的鱼肉质紧，餐馆煎煮后配酸汤见鲜"]],"itin":["由建水站转车进元阳新街，下午去坝达看梯田夕照","清早到多依树看水田光线，接着去阿者科走开放村路","从住宿点去箐口哈尼民俗村，留足车程返回建水站"]},{"no":84,"id":"c084","provId":"YN","provName":"云南","city":"丙中洛","landmark":"怒江大峡谷","code":"BSD","py":"BINGZHONGLUO","hasAirport":true,"trainStation":"保山站","season":"10至11月看峡谷","reason":"丙中洛的村落散在怒江转弯处与山坡上，沿峡谷公路从贡山慢慢往北走，才能看清江水怎样绕过山体。","specs":[["贡山黑蜂蜜","约¥65/罐","蜜香浓淡随花期变化，选注明产地的小瓶更方便"],["怒江草果","约¥28/100克","剖开有浓厚辛香，炖牛羊肉可放少量去腥提味"]],"itin":["保山站出发走怒江公路到丙中洛，抵镇后在附近休息","从镇区去怒江第一湾公开观景点，再走重丁村和教堂外","沿峡谷北行至雾里村公开步道入口，按路况原路返贡山"]},{"no":85,"id":"c085","provId":"YN","provName":"云南","city":"雨崩","landmark":"神瀑","code":"DIG","py":"YUBENG","hasAirport":true,"trainStation":"香格里拉站","season":"5至6月或9至10月","reason":"雨崩的雪山藏在村后，走到神瀑要穿过森林和溪流，住进下雨崩能把最从容的时间留给徒步。","specs":[["德钦松茸干","约¥95/50克","干片泡发后菌香仍明显，少量加进清鸡汤就够"],["德钦酥油茶","约¥15/壶","茶汤咸香而厚，天凉时配青稞饼入口更柔和"]],"itin":["香格里拉站转德钦飞来寺，夜宿观景点附近适应海拔","早乘景区接驳进下雨崩，按天气和体力往返神瀑步道","沿村道看雪山与田地，随后乘景区接驳返德钦再转车"]},{"no":86,"id":"c086","provId":"GZ","provName":"贵州","city":"荔波","landmark":"小七孔","code":"LLB","py":"LIBO","hasAirport":true,"trainStation":"荔波站","season":"4至5月或9至10月","reason":"小七孔的水色随水深和树荫改变，石桥、瀑布和水上森林间都有步道串联，适合把一天留在河谷。","specs":[["荔波酸肉","约¥45/250克","腌制的酸香明快，炒熟之后配粥饭都开胃"],["荔波枇杷","约¥35/盒","熟透的果肉清甜多汁，短程买小盒避免挤压"]],"itin":["到荔波站后进县城走樟江沿岸和荔波古镇，住城区","从县城去小七孔，按接驳顺走卧龙潭至古桥沿线","次日先看大七孔开放的峡谷线路，午后返荔波站"]},{"no":87,"id":"c087","provId":"GZ","provName":"贵州","city":"兴义","landmark":"万峰林","code":"ACX","py":"XINGYI","hasAirport":true,"trainStation":"兴义南站","season":"3至5月或9至11月","reason":"万峰林的锥状山峰一座座拔地而起，寨子沿田埂展开，住在寨里既能看晨雾，也能等到晚灯。","specs":[["兴义鸡肉汤圆","约¥28/盒","薄糯皮里包咸鲜肉馅，煮熟后可配鸡汤吃"],["兴义刷把头","约¥30/盒","面皮里包笋丁和肉末，蒸好蘸一点辣碟吃"]],"itin":["到兴义南站后赴万峰林下纳灰村，傍晚沿田边步道走","乘万峰林景区车看峰林全景，回纳灰河畔逛村寨","从兴义市区去马岭河峡谷开放栈道，游完返兴义南站"]},{"no":88,"id":"c088","provId":"GZ","provName":"贵州","city":"肇兴","landmark":"侗寨鼓楼群","code":"KWL","py":"ZHAOXING","hasAirport":true,"trainStation":"从江站","season":"4至5月或9至10月","reason":"肇兴的鼓楼、花桥和木屋围着水道，往上到堂安能俯看梯田，走两天就能看见侗寨的山地生活。","specs":[["肇兴侗布小包","约¥48/件","本地染织常见靛蓝，选一只带棉布纹的小包"],["黎平雀舌","约¥65/50克","芽头细嫩且茶汤清爽，短时间冲泡更显甘味"]],"itin":["由从江站接驳到肇兴侗寨住下，沿溪走鼓楼与花桥","早上按开放线路前往堂安侗寨，走梯田游步道看田面","回肇兴逛织染店和寨内河巷，午饭后回从江站"]},{"no":89,"id":"c089","provId":"GZ","provName":"贵州","city":"镇远","landmark":"舞阳河古城","code":"KJH","py":"ZHENYUAN","hasAirport":true,"trainStation":"镇远站","season":"4至5月或9至10月","reason":"舞阳河在镇远城里拐了一道大弯，桥、巷和依山建起的青龙洞顺势分布，沿河走就能读出古城形状。","specs":[["镇远道菜","约¥22/瓶","盐腌菜叶切细后咸香，取一筷拌面或配米粥"],["镇远红酸汤","约¥28/瓶","发酵番茄汤底酸香鲜明，回家下鱼片和豆腐都好"]],"itin":["到镇远站后沿舞阳河步行至祝圣桥，傍晚看河面灯影","清早爬石屏山开放步道，下午过桥参观青龙洞古建筑群","从镇远乘车到下舞阳河乘船看峡谷，午后回镇远站"]},{"no":90,"id":"c090","provId":"SC","provName":"四川","city":"稻城亚丁","landmark":"牛奶海","code":"DCY","py":"DAOCHENGYADING","hasAirport":true,"trainStation":"稻城县汽车站","season":"9至10月看秋色","reason":"亚丁的雪峰、草甸和高山湖分布在不同海拔，先走冲古与洛绒，再决定是否去牛奶海更从容。","specs":[["稻城青稞饼","约¥22/袋","烤制后有朴素粮香，掰小块配咸酥油茶正好"],["稻城牦牛肉干","约¥65/250克","肉丝耐嚼带风干香，选独立小袋便于行前分装"]],"itin":["从云南香格里拉站转客运，经乡城到稻城香格里拉镇入住","从景区换乘点到冲古草甸与冲古寺，看开放的短线","走景区开放的洛绒牛场线路，开放且体力足再去牛奶海"]},{"no":91,"id":"c091","provId":"SC","provName":"四川","city":"色达","landmark":"喇荣五明佛学院","code":"GZG","py":"SEDA","hasAirport":true,"trainStation":"色达县汽车客运站","season":"6至9月看高原草地","reason":"色达山坡上成片的红色房屋最抢眼，配上县城周边的草原与寺院，就能看到高原生活还有不同的空间。","specs":[["色达牦牛酸奶","约¥12/碗","奶香浓而酸味直接，拌一点糖可以中和入口"],["甘孜青稞糌粑","约¥24/500克","青稞炒熟磨粉后香味明显，拌热茶能捏成小团"]],"itin":["乘车抵色达县城后先走金马草原周边，在县城休整","预约成功后从集散点乘车进喇荣沟，按指定路线参观","从色达县城去东嘎寺开放区参访，午后回县城离开"]},{"no":92,"id":"c092","provId":"SC","provName":"四川","city":"川西小环线","landmark":"四姑娘山","code":"CTU","py":"CHUANXIXIAOHUANXIAN","hasAirport":true,"trainStation":"小金县客运站（汽车）","season":"5至6月或9至10月","reason":"四姑娘山山脚的沟谷能近看雪峰与草甸，沿小金回到丹巴再出川西，高山地貌和藏寨便连成一条线。","specs":[["小金苹果","约¥38/箱","高海拔日照下成熟的果子酸甜，近程适合买小箱"],["丹巴藏香猪腊肉","约¥75/500克","腊肉带烟香，蒸软切薄片更容易尝到肉味"]],"itin":["抵都江堰站后换乘公路车辆，赴四姑娘山镇双桥沟附近住宿","上午乘景区车游双桥沟，午后经小金前往丹巴县城住宿","丹巴走甲居藏寨公开线路，经泸定和雅安方向返成都"]},{"no":93,"id":"c093","provId":"HK","provName":"中国香港","city":"麦理浩径","landmark":"西贡段","code":"HKG","py":"MAILIHAOJING","hasAirport":true,"trainStation":"钻石山站","season":"10至12月宜徒步","reason":"麦理浩径西贡段一侧是摊开的水库和海湾，一侧是火山岩海崖，短线也能把这里的地质与岸线看清楚。","specs":[["西贡海鲜干货","约¥60/袋","鱼干咸鲜味浓，适合蒸肉饼或与粥饭一同吃"],["西贡鱼丸","约¥32/份","鱼味淡鲜而口感弹韧，配辣汁吃是街头常见做法"]],"itin":["从钻石山转巴士到西贡码头，傍晚沿海滨公开步道走","从西贡转正规车辆到万宜水库东坝，游地质步道后返镇","从西贡到北潭涌走麦理浩径第一段开放短线后折返"]},{"no":94,"id":"c094","provId":"HK","provName":"中国香港","city":"大澳","landmark":"水上棚屋","code":"HKG","py":"DAAO","hasAirport":true,"trainStation":"东涌站","season":"10至12月逛渔村","reason":"大澳的棚屋沿水道伸成两排，横过人行桥就能看到另一侧的生活，慢走一圈比只到码头拍照更有意思。","specs":[["大澳虾酱","约¥40/瓶","发酵香咸而有海味，用少量与豆角或鱿鱼同炒"],["大澳咸鱼","约¥50/袋","晒干后咸鲜浓缩，切小块蒸肉饼更能带出香味"]],"itin":["从东涌乘巴士进大澳，沿街市和新基桥看棚屋","走大澳公开的海旁通道到旧警署一带，傍晚回村","从大澳乘车到昂坪看天坛大佛，回东涌转港铁"]},{"no":95,"id":"c095","provId":"HK","provName":"中国香港","city":"西贡","landmark":"西贡海","code":"HKG","py":"XIGONG","hasAirport":true,"trainStation":"坑口站","season":"10至12月看海湾","reason":"西贡海里的一座座小岛把岸线割成许多安静海湾，从镇上出海或步行沿岸，都能看到海水颜色的变化。","specs":[["西贡虾干","约¥68/小袋","海虾干鲜味浓，泡水后煮粥可以少放一点盐"],["西贡鱼蛋","约¥30/份","现煮鱼蛋带鱼糜香，街边加咖喱汁吃更常见"]],"itin":["由坑口站转车进西贡市中心，沿码头和海滨散步","看天气从西贡乘合规街渡去桥咀岛，走开放海岸后返镇","乘船去盐田梓看村落和盐田，按回程船班回西贡"]},{"no":96,"id":"c096","provId":"MO","provName":"中国澳门","city":"路环","landmark":"黑沙海滩+九澳村","code":"MFM","py":"LUHUAN","hasAirport":true,"trainStation":"石排湾站","season":"10至12月走海岸","reason":"路环在村巷之外还有黑沙海滩与九澳山海，从小广场走到海边，能体会澳门半岛以南更舒展的尺度。","specs":[["路环葡式蛋挞","约¥13/个","焦糖色挞面下是软嫩蛋馅，买现烤的层酥最明显"],["路环杏仁饼","约¥45/盒","小饼粉酥带杏仁香，密封分装适合带回配茶"]],"itin":["从路氹转车到路环市区，走圣方济各教堂与码头旧街","由路环市区到黑沙海滩，沿开放海岸步道短走再返","搭巴士到九澳村看公开村道和海湾，再转车回路氹"]},{"no":97,"id":"c097","provId":"MO","provName":"中国澳门","city":"大三巴","landmark":"圣保罗遗址","code":"MFM","py":"DASANBA","hasAirport":true,"trainStation":"妈阁站","season":"10至12月走老街","reason":"大三巴的石刻立面后面只剩遗址，从炮台回到议事亭前地，几段坡道就能看到澳门老城建筑的密度。","specs":[["澳门杏仁饼","约¥48/盒","绿豆粉饼口感粉酥，小颗杏仁粒咬起来有清香"],["澳门猪肉脯","约¥60/袋","肉纤维韧而带蜜香，剪成小块适合与人分食"]],"itin":["从议事亭前地走玫瑰堂与大三巴牌坊，傍晚回旧城住","从大三巴一带登大炮台，再逛澳门博物馆和恋爱巷","沿港口方向去妈阁庙和海事博物馆，再乘轻轨离开"]},{"no":98,"id":"c098","provId":"TW","provName":"中国台湾","city":"花莲","landmark":"太鲁阁","code":"HUN","py":"HUALIAN","hasAirport":true,"trainStation":"花莲站","season":"10至12月观山海","reason":"太鲁阁的大理岩山壁仍能从开放步道看见，花莲海岸又把视线放远，分两天安排更好应对路况。","specs":[["花莲麻糬","约¥45/盒","软糯外皮裹花生或红豆，买独立包装比较好带"],["花莲薯","约¥38/盒","地瓜馅细绵微甜，配一杯无糖乌龙更容易入口"]],"itin":["到新城（太鲁阁）站后转游客中心，走台地步道开放段","到崇德游憩区按开放步道看清水断崖，再返回新城","由新城赴七星潭沿公开海岸散步，经花莲市区乘车"]},{"no":99,"id":"c099","provId":"TW","provName":"中国台湾","city":"台东","landmark":"伯朗大道","code":"TTT","py":"TAIDONG","hasAirport":true,"trainStation":"台东站","season":"5至6月或9至10月","reason":"池上稻田沿纵谷铺开，伯朗大道没有太多遮挡，顺着田埂骑一段就能看出稻作怎样塑造当地风景。","specs":[["池上米","约¥42/千克","米饭煮好粒粒饱满，选真空小包更轻便好拿"],["台东洛神花干","约¥30/袋","泡开后味道鲜酸，放一点蜂蜜更容易入口"]],"itin":["到池上站后租车沿大坡池绕行，傍晚在池上镇入住","从池上镇骑行串伯朗大道和金城武树，按田埂标识行驶","上午搭火车到关山走环镇自行车道，随后从关山站离开"]},{"no":100,"id":"c100","provId":"TW","provName":"中国台湾","city":"金门","landmark":"翟山坑道","code":"KNH","py":"JINMEN","hasAirport":true,"trainStation":"金城车站（巴士）","season":"10至12月游聚落","reason":"翟山坑道把花岗岩内的水道展现出来，回到金城逛红砖聚落和古街，还能看到岛上的日常生活。","specs":[["金门贡糖","约¥42/盒","花生糖有明显口感层次，选小颗包装泡茶时吃"],["金门高粱酒","约¥160/瓶","粮食蒸馏香直接，挑有原厂标识的小瓶做风味尝试"]],"itin":["抵金门后去金城模范街和清金门镇总兵署，住金城","由金城赴翟山坑道，走水道开放区后转珠山聚落","去水头聚落走得月楼和古厝，再经金城去机场"]},{"no":101,"id":"c101","provId":"CQ","provName":"重庆","city":"重庆","landmark":"洪崖洞与魔幻8D山城","code":"CKG","py":"CHONGQING","hasAirport":true,"trainStation":"重庆北站","season":"3至5月或10至11月","reason":"洪崖洞的吊脚楼在江边向上叠起，从高处进、低处出，就能直观体会重庆街巷为何经常有两种高度。","specs":[["重庆火锅底料","约¥28/袋","牛油和花椒味浓，按家里口味分次加更容易调"],["重庆陈麻花","约¥22/袋","小麻花酥脆，甜口和椒盐口都适合路上拆开吃"]],"itin":["从重庆北站去解放碑，晚上从千厮门大桥看洪崖洞","沿渝中半岛走十八梯和山城巷，傍晚到长江索道","从李子坝看轨道穿楼，再走鹅岭二厂和公园后乘车"]},{"no":102,"id":"c102","provId":"XZ","provName":"西藏","city":"拉萨","landmark":"布达拉宫日光之城","code":"LXA","py":"LASA","hasAirport":true,"trainStation":"拉萨站","season":"5至6月或9至10月","reason":"拉萨晴天的光让布达拉宫轮廓格外清晰，走几段老城街道再上宫殿，能把雪山城市的尺度一点点看清。","specs":[["拉萨青稞饼干","约¥28/袋","烤制后显出青稞谷物香，独立小袋适合途中吃"],["拉萨牦牛肉干","约¥68/250克","风干后肉味结实，挑清楚标注产地和规格的小包"]],"itin":["到拉萨站后入住市区缓慢适应海拔，傍晚近处散步","按预约时段参观布达拉宫，视体力在宗角禄康缓行","从八廓街步行去大昭寺开放区域，留足去车站时间"]}];
      const TREASURE_CITIES = TREASURE_CITIES_RAW.map(c => {
        const specs = c.specs.map((s, i) => ({
          name: s[0],
          desc: s[2] || (i === 0 ? `${c.provName}高口碑地道风味，宅家也能先尝一口当地烟火气` : `${c.city}人气必买伴手礼，追剧下午茶或送朋友都超加分`),
          price: s[1]
        }));
        return Object.assign({}, c, {
          artKey: c.id,
          img: `images/${c.id}.webp`,
          reason: c.reason || `以「${c.landmark}」闻名的宝藏目的地，完美契合你的精神籍贯气场，逛吃拍大片一站式拿捏。`,
          specs,
          itin: c.itin || [
            `抵达${c.city}打卡核心地标「${c.landmark}」+ 逛老街寻味`,
            '深度慢游周边小众秘境与人气夜市 + 解锁地道本地风味',
            `清晨喝杯特色茶咖 + 带份${specs[0].name}满载返程`
          ]
        });
      });
      const TOTAL_CITIES = TREASURE_CITIES.length;

      

      const elPcCanvas = document.getElementById('pc-pixel-canvas');
      const elBpSceneryCanvas = document.getElementById('bp-scenery-canvas');
      const elTrSceneryCanvas = document.getElementById('tr-scenery-canvas');
      let pixelPlayer = null;
      function isPixelBuild() {
        return !!elPcCanvas;
      }
      function ensurePixelPlayerInstance() {
        if (pixelPlayer) return pixelPlayer;
        if (window.China102Pixel && window.CHINA_102_PIXEL_PACK) {
          pixelPlayer = window.China102Pixel.createPlayer();
          pixelPlayer.loadPack(window.CHINA_102_PIXEL_PACK);
          return pixelPlayer;
        }
        return null;
      }
      function isPixelEngine() {
        return !!(ensurePixelPlayerInstance() || (window.PIXEL_100_DATA && window.decodePixelCanvas));
      }
      function pixelDecode(key) {
        const p = ensurePixelPlayerInstance();
        if (p) return p.decode(key);
        return window.decodePixelCanvas ? window.decodePixelCanvas(key) : null;
      }
      function pixelDrawStatic(canvas, key) {
        const p = ensurePixelPlayerInstance();
        if (p) return p.drawStatic(canvas, key);
        return window.drawCityPixelStatic ? window.drawCityPixelStatic(canvas, key) : false;
      }
      function pixelRenderFrame(canvas, key, tSec) {
        const p = ensurePixelPlayerInstance();
        if (p) return p.renderFrame(canvas, key, tSec);
        if (window.renderAnimatedFrame) {
          window.renderAnimatedFrame(canvas, key, tSec);
          return true;
        }
        return pixelDrawStatic(canvas, key);
      }
      function pixelPlay(canvas, key) {
        const p = ensurePixelPlayerInstance();
        if (p) return p.play(canvas, key);
        if (window.startCityPixelAnim) window.startCityPixelAnim(canvas, key);
      }
      function pixelStop(canvas) {
        const p = ensurePixelPlayerInstance();
        if (p) return p.stop(canvas);
        if (window.stopCityPixelAnim) window.stopCityPixelAnim(canvas);
      }
      function pixelSetPaused(paused) {
        const p = ensurePixelPlayerInstance();
        if (p) return p.setPaused(paused);
        if (window.setPixelAnimPaused) window.setPixelAnimPaused(paused);
      }
      function loadClassicScript(src) {
        return new Promise((resolve) => {
          const s = document.createElement('script');
          s.src = src;
          s.async = true;
          s.onload = () => resolve(true);
          s.onerror = () => resolve(false);
          document.head.appendChild(s);
        });
      }
      let pixelLoadPromise = null;
      function ensurePixelEngineLoaded() {
        if (!isPixelBuild()) return Promise.resolve(false);
        if (isPixelEngine()) return Promise.resolve(true);
        if (pixelLoadPromise) return pixelLoadPromise;
        const playerSrc = elPcCanvas && elPcCanvas.dataset.pixelPlayer;
        const dataSrc = elPcCanvas && elPcCanvas.dataset.pixelData;
        const srcs = (playerSrc && dataSrc)
          ? [playerSrc, dataSrc]
          : [(elPcCanvas && elPcCanvas.dataset.pixelSrc) || 'pixel_art_102.js'];
        pixelLoadPromise = Promise.all(srcs.map(loadClassicScript)).then((results) => {
          const ok = results.every(Boolean) && isPixelEngine();
          if (!ok) {
            pixelLoadPromise = null;
            return false;
          }
          if (state.view === 'result' || state.view === 'treasure') {
            renderTreasureCard();
            syncPixelAnimState();
          } else if (state.view === 'quiz' && state.history.length >= 2) {
            preloadBayesianTopCities();
          }
          return true;
        });
        return pixelLoadPromise;
      }
      const PRELOADED_KEYS = new Set();
      function preloadCityAsset(cityObj) {
        if (!cityObj) return;
        const key = cityObj.artKey || cityObj.id;
        if (isPixelBuild()) {
          if (!isPixelEngine() || !key || PRELOADED_KEYS.has(key)) return;
          PRELOADED_KEYS.add(key);
          setTimeout(() => { try { pixelDecode(key); } catch (_) {} }, 0);
        } else {
          const url = cityObj.img;
          if (!url || PRELOADED_KEYS.has(url)) return;
          PRELOADED_KEYS.add(url);
          const im = new Image();
          im.decoding = 'async';
          im.src = url;
          if (im.decode) im.decode().catch(() => {});
        }
      }
      function preloadBayesianTopCities() {
        if (state.history.length < 2) return;
        const ranked = PROVINCES.map(p => ({ id: p.id, prob: state.probs[p.id] || 0 })).sort((a,b) => b.prob - a.prob).slice(0, 2);
        const topIds = new Set(ranked.map(r => r.id));
        TREASURE_CITIES.filter(c => topIds.has(c.provId)).slice(0, 3).forEach(c => preloadCityAsset(c));
      }
      function preloadSwipeWindow() {
        const q = (state.treasureQueue && state.treasureQueue.length) ? state.treasureQueue : TREASURE_CITIES;
        for (let d = -1; d <= 2; d++) {
          const item = q[(state.treasureIdx + d + q.length) % q.length];
          if (item) preloadCityAsset(item);
        }
      }

      const state = {
        view: 'home',
        ticketType: 'postcard', // 'postcard' | 'boarding' | 'train'
        treasureQueue: [],
        probs: {},
        history: [],
        currentQuestion: null,
        isTransitioning: false,
        dnaResult: null,
        personaResult: null,
        decisiveClues: [],
        treasureIdx: 0,
        treasureMode: 'opposite',
        treasureSeed: 0,
        realProvId: null,
        teaserUnlocked: true,
        feedbackSubmitted: false,
        isMysteryEnding: false,
        lastShareUrl: '',
        lastShareFilename: 'share.jpg',
        lastShareCanvas: null,
        lastShareMediaUrl: null,
        lastShareCacheKey: '',
        lastShareNoteTitle: '测测你的精神籍贯',
        lastShareNoteContent: '',
        isPostingNote: false
      };
      let quizTransitionTimer = null;
      let gameSessionId = 0;
      let scratchCloseTimer = null;
      let ticketPopCloseTimer = null;
      let activeShareObjectUrl = null;
      let exportSeq = 0;
      const MAX_SHARE_CACHE = 8;
      const sharePrepCache = new Map();
      const sceneryImgCache = new Map();
      let pixelExportCanvas = null;
      let sharePrewarmTimer = null;
      let sharePrewarmIdleId = null;

      const BAR_COLORS = ['#FF2442', '#FF9F43', '#16B89A', '#3B82F6', '#D1D5DB'];

      const views = {
        home: document.getElementById('view-home'),
        quiz: document.getElementById('view-quiz'),
        result: document.getElementById('view-result'),
        treasure: document.getElementById('view-treasure')
      };

      const elHomeTotal = document.getElementById('home-total-count');
      const elQuizBar = document.getElementById('quiz-progress-bar');
      const elQuizPct = document.getElementById('quiz-progress-pct');
      const elQuizRoastWrap = document.getElementById('quiz-roast-wrap');
      const elQuizRoast = document.getElementById('quiz-roast-text');
      const elQuizTagsWrap = document.getElementById('quiz-tags-wrap');
      const elQuizCard = document.getElementById('quiz-card-container');
      const elQuizCatBadge = document.getElementById('quiz-cat-badge');
      const elQuizText = document.getElementById('quiz-question-text');
      const elQuizOptions = document.getElementById('quiz-options-list');
      const elUndoBtn = document.getElementById('btn-undo-step');

      const elResultShell = document.getElementById('result-card-shell');
      const elResultStripe = document.getElementById('result-stripe');
      const elResHeaderBadge = document.getElementById('res-header-badge');
      const elResRarityBadge = document.getElementById('res-rarity-badge');
      const elResFormula = document.getElementById('res-formula-headline');
      const elResPersona = document.getElementById('res-persona-title');
      const elResDesc = document.getElementById('res-summary-desc');
      const elResStacked = document.getElementById('res-stacked-bar');
      const elResBreakdown = document.getElementById('res-breakdown-list');
      const elResTags = document.getElementById('res-dna-tags');

      const elTcCityName = document.getElementById('tc-city-name');
      const elTcProvName = document.getElementById('tc-prov-name');
      const elTcSeason = document.getElementById('tc-season');
      const elTcReason = document.getElementById('tc-reason');
      const elTcSpecGrid = document.getElementById('tc-specialty-grid');
      const elTcItinerary = document.getElementById('tc-itinerary-box');

      const elFbActions = document.getElementById('feedback-actions');
      const elFbPicker = document.getElementById('feedback-picker');
      const elProvGrid = document.getElementById('province-grid');
      const elFbDone = document.getElementById('feedback-done');
      const elToast = document.getElementById('toast');

      let toastTimer = null;
      function showToast(msg) {
        elToast.textContent = msg;
        elToast.classList.add('show');
        if (toastTimer) clearTimeout(toastTimer);
        toastTimer = setTimeout(() => elToast.classList.remove('show'), 2300);
      }

      function syncPixelAnimState() {
        if (!isPixelEngine()) return;
        const popOpen = !!(elTicketPopModal && !elTicketPopModal.classList.contains('hidden'));
        const inTreasure = state.view === 'treasure';
        const inResult = state.view === 'result';
        const shouldRun = !document.hidden && (popOpen || inTreasure || inResult);
        const teaserCanvas = (isPixelBuild() && elTeaserArtBanner && elTeaserArtBanner._refs) ? elTeaserArtBanner._refs.media : null;
        const modalCanvas = (popOpen && elTicketPopSlot) ? elTicketPopSlot.querySelector('canvas.ticket-scenery-media') : null;
        const managedCanvases = [teaserCanvas, elPcCanvas, elBpSceneryCanvas, elTrSceneryCanvas];
        let activeCanvas = null;
        if (popOpen && modalCanvas) {
          activeCanvas = modalCanvas;
        } else if (inTreasure) {
          activeCanvas = state.ticketType === 'postcard' ? elPcCanvas : (state.ticketType === 'boarding' ? elBpSceneryCanvas : elTrSceneryCanvas);
        } else if (inResult && teaserCanvas) {
          activeCanvas = teaserCanvas;
        }
        managedCanvases.forEach(cv => {
          if (cv && cv !== activeCanvas) pixelStop(cv);
        });
        pixelSetPaused(!shouldRun);
        if (shouldRun && activeCanvas) {
          const prov = getCurrentTreasureProv();
          if (prov) {
            pixelPlay(activeCanvas, prov.artKey || prov.cityKey);
          }
        }
      }

      function switchView(name) {
        stopConfetti();
        state.view = name;
        Object.keys(views).forEach(k => views[k].classList.toggle('hidden', k !== name));
        syncPixelAnimState();
        if (name === 'result' && state.dnaResult) {
          scheduleSharePrewarm('dna');
        } else if (name === 'treasure' && state.dnaResult) {
          scheduleSharePrewarm('ticket');
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }

      function updateStats() {
        if (elHomeTotal) elHomeTotal.textContent = totalPlayed.toLocaleString('zh-CN');
      }

      function initProbs() {
        const weights = PROVINCE_CODES.map(code => Math.pow(1 + (Number(provincePriors[code]) || 0), 0.25));
        const norm = normalizeArr(weights);
        const p = {};
        PROVINCE_CODES.forEach((code, idx) => { p[code] = norm[idx]; });
        return p;
      }

      function showRoastBubble(text) {
        if (!text) {
          elQuizRoastWrap.classList.add('hidden');
          return;
        }
        elQuizRoast.textContent = text;
        elQuizRoastWrap.classList.remove('hidden');
        elQuizRoastWrap.style.animation = 'none';
        void elQuizRoastWrap.offsetWidth;
        elQuizRoastWrap.style.animation = '';
      }

      function startGame() {
        if (quizTransitionTimer) {
          clearTimeout(quizTransitionTimer);
          quizTransitionTimer = null;
        }
        gameSessionId += 1;
        clearSharePrepCache();
        sfxClick();
        ensurePixelEngineLoaded();
        const nextProbs = initProbs();
        const firstPick = chooseNextQuestion(nextProbs, []);
        if (!firstPick || !firstPick.question) {
          showToast('题库加载失败，请刷新页面重试');
          return;
        }
        state.probs = nextProbs;
        state.history = [];
        state.decisiveClues = [];
        state.dnaResult = null;
        state.personaResult = null;
        state.isTransitioning = false;
        state.feedbackSubmitted = false;
        state.ticketType = 'postcard';
        state.treasureIdx = 0;
        state.treasureMode = 'opposite';
        state.treasureSeed = Math.floor(Math.random() * 1000000);
        state.realProvId = null;
        state.teaserUnlocked = true;
        state.isMysteryEnding = false;
        state.currentQuestion = firstPick.question;
        showRoastBubble('');
        switchView('quiz');
        renderQuiz();
      }

      function renderQuiz() {
        const q = state.currentQuestion;
        if (!q) { finishQuiz(); return; }

        const stepNum = state.history.length + 1;
        const ranked = getRankedProbs(state.probs);
        const topProb = ranked[0] ? ranked[0].prob : 0;
        const stepPct = (stepNum / MAX_QUESTIONS) * 100;
        const radarPct = state.history.length >= 2 ? topProb * 92 : 0;
        const pct = Math.max(8, Math.min(96, Math.round(Math.max(stepPct, radarPct))));
        elQuizPct.textContent = `第 ${stepNum} 题 · 最多 ${MAX_QUESTIONS} 题`;
        elQuizBar.style.width = pct + '%';

        if (state.history.length > 0) {
          elQuizTagsWrap.classList.remove('hidden');
          elQuizTagsWrap.innerHTML = '';
          state.history.slice(-6).forEach(item => {
            const cat = CATEGORIES[item.question.category] || CATEGORIES.dialect;
            const span = document.createElement('span');
            span.className = 'mini-pill ' + cat.pill;
            span.textContent = '#' + item.tag;
            elQuizTagsWrap.appendChild(span);
          });
          elUndoBtn.classList.remove('hidden');
        } else {
          elQuizTagsWrap.classList.add('hidden');
          elUndoBtn.classList.add('hidden');
        }

        const cat = CATEGORIES[q.category] || CATEGORIES.dialect;
        elQuizCatBadge.className = 'mini-pill ' + cat.pill;
        elQuizCatBadge.textContent = cat.label;
        elQuizText.textContent = q.text;

        elQuizCard.classList.remove('animate-card');
        void elQuizCard.offsetWidth;
        elQuizCard.classList.add('animate-card');

        elQuizOptions.innerHTML = '';
        q.options.forEach((opt, idx) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'option-btn';
          btn.innerHTML = `<span class="option-text">${opt.label}</span><span class="option-num">${idx + 1}</span>`;
          btn.addEventListener('click', () => handleSelectOption(idx, btn));
          elQuizOptions.appendChild(btn);
        });
      }

      function handleSelectOption(optIdx, btnEl) {
        if (state.isTransitioning) return;
        state.isTransitioning = true;
        sfxClick();

        btnEl.classList.add('selected');
        const q = state.currentQuestion;
        const chosen = q.options[optIdx];
        const prevProbs = Object.assign({}, state.probs);
        const updated = updatePosterior(prevProbs, q, optIdx);
        state.probs = updated.probs;

        const tag = chosen.shortTag || chosen.label;
        state.history.push({
          question: q,
          optIdx,
          optId: chosen.id,
          tag,
          isFallback: Boolean(chosen.isFallbackNone),
          lift: updated.lift,
          prevProbs
        });
        preloadBayesianTopCities();

        const nextCandidate = chooseNextQuestion(state.probs, state.history);
        const willStop = shouldStopQuiz(state.probs, state.history, nextCandidate);
        showRoastBubble(buildDynamicRoast(q, chosen, state.probs, state.history, willStop ? null : nextCandidate));

        const mySession = gameSessionId;
        if (quizTransitionTimer) clearTimeout(quizTransitionTimer);
        quizTransitionTimer = setTimeout(() => {
          quizTransitionTimer = null;
          if (mySession !== gameSessionId) return;
          if (willStop) {
            finishQuiz();
          } else {
            state.currentQuestion = nextCandidate.question;
            state.isTransitioning = false;
            renderQuiz();
          }
        }, 400);
      }

      function undoLastStep() {
        if (state.isTransitioning) return;
        if (state.history.length === 0) { switchView('home'); return; }
        sfxClick();
        const last = state.history.pop();
        state.probs = last.prevProbs;
        state.currentQuestion = last.question;
        showRoastBubble('好吧好吧，给你一次重新做人的机会～');
        renderQuiz();
      }

      function finishQuiz() {
        state.isTransitioning = false;
        totalPlayed += 1;
        saveStorage();
        updateStats();

        const totalAnswered = state.history.length;
        const fallbackCount = state.history.filter(h => h.isFallback).length;
        const ranked = getRankedProbs(state.probs);
        const topRawProb = ranked[0] ? ranked[0].prob : 0;
        state.isMysteryEnding = (totalAnswered >= 5 && (fallbackCount / totalAnswered) >= 0.7) || (totalAnswered >= 6 && topRawProb < 0.12);
        state.dnaResult = computeDnaBreakdown(state.probs);
        state.treasureQueue = buildTreasureQueue(state.dnaResult.fullRanked, state.treasureMode, state.treasureSeed, state.realProvId);
        if (state.isMysteryEnding) {
          state.decisiveClues = [
            { tag: '反侦察天花板', question: { category: 'habit' } },
            { tag: '纯路人大师', question: { category: 'memory' } },
            { tag: '零破绽隐身', question: { category: 'dialect' } },
            { tag: '地球坐标保密', question: { category: 'climate' } }
          ];
          state.dnaResult.items = [
            { id: 'MY1', name: '互联网原住民', trait: '冲浪十级隐身大师', pct: 40 },
            { id: 'MY2', name: '反侦察天花板', trait: '零破绽全选纯路人', pct: 35 },
            { id: 'MY3', name: '火星驻地代表', trait: '地球坐标高度机密', pct: 25 }
          ];
          state.dnaResult.othersPct = 0;
          state.dnaResult.othersTop3 = [];
          state.personaResult = {
            rarity: '🛸 隐藏彩蛋结局',
            title: '「雷达投降了 · 神秘地球公民」',
            desc: '连续选了这么多次“都不是，纯路人”，你把方言、口味和习惯藏得严严实实，灵魂雷达已经冒烟了！要么是真·隐世高人，要么刚才在故意调戏侦探吧 😂'
          };
          state.treasureIdx = Math.floor(Math.random() * 6);
        } else {
          state.decisiveClues = getDecisiveClues(state.history, state.dnaResult.items[0].id, 6);
          state.personaResult = generateDnaPersona(state.dnaResult.items);
          state.treasureIdx = 0;
        }

        renderResult();
        switchView('result');
        openScratchReveal();
      }

      const CITY_META = {
        BJ: { code: 'PEK', py: 'BEIJING', gate: 'A06' }, TJ: { code: 'TSN', py: 'TIANJIN', gate: 'A12' },
        HE: { code: 'BPE', py: 'ANAYA', gate: 'B03' },   SX: { code: 'DAT', py: 'DATONG', gate: 'B08' },
        NM: { code: 'HLD', py: 'HULUNBEIER', gate: 'C02' }, LN: { code: 'DLC', py: 'DALIAN', gate: 'B15' },
        JL: { code: 'YNJ', py: 'YANJI', gate: 'A18' },   HL: { code: 'HRB', py: 'HARBIN', gate: 'C09' },
        SH: { code: 'SHA', py: 'SHANGHAI', gate: 'A01' }, JS: { code: 'YTY', py: 'YANGZHOU', gate: 'B05' },
        ZJ: { code: 'HYN', py: 'TAIZHOU', gate: 'B11' }, AH: { code: 'TXN', py: 'HONGCHUN', gate: 'C04' },
        FJ: { code: 'JJN', py: 'QUANZHOU', gate: 'A09' }, JX: { code: 'JDZ', py: 'JINGDEZHEN', gate: 'B07' },
        SD: { code: 'WEH', py: 'WEIHAI', gate: 'C11' },  HA: { code: 'LYA', py: 'LUOYANG', gate: 'A14' },
        HB: { code: 'XFN', py: 'XIANGYANG', gate: 'B09' }, HN: { code: 'CSX', py: 'CHANGSHA', gate: 'A16' },
        GD: { code: 'SDE', py: 'SHUNDE', gate: 'B02' },  GX: { code: 'LZH', py: 'LIUZHOU', gate: 'C06' },
        HI: { code: 'WNG', py: 'WANNING', gate: 'A20' }, CQ: { code: 'CKG', py: 'CHONGQING', gate: 'B18' },
        SC: { code: 'LSN', py: 'LESHAN', gate: 'B12' },  GZ: { code: 'KWE', py: 'GUIYANG', gate: 'C08' },
        YN: { code: 'LUM', py: 'MANGSHI', gate: 'A22' }, XZ: { code: 'LXA', py: 'LHASA', gate: 'C01' },
        SN: { code: 'XIY', py: 'XIAN', gate: 'A08' },    GS: { code: 'THQ', py: 'TIANSHUI', gate: 'B14' },
        QH: { code: 'XNN', py: 'XINING', gate: 'C05' },  NX: { code: 'ZHY', py: 'ZHONGWEI', gate: 'C12' },
        XJ: { code: 'KHG', py: 'KASHI', gate: 'C18' },   TW: { code: 'TNN', py: 'TAINAN', gate: 'A15' },
        HK: { code: 'HKG', py: 'HONGKONG', gate: 'A03' }, MO: { code: 'MFM', py: 'MACAO', gate: 'A05' }
      };

      const elTabBoarding = document.getElementById('tab-boarding');
      const elTabTrain = document.getElementById('tab-train');
      const elRealBoarding = document.getElementById('real-boarding-wrap');
      const elRealTrain = document.getElementById('real-train-wrap');
      const elShareModal = document.getElementById('share-modal');
      const elSharePreviewImg = document.getElementById('share-preview-img');
      const elShareModalTitle = document.getElementById('share-modal-title');
      const elShareModalActions = document.getElementById('share-modal-actions');
      const elBtnShareSaveAlbum = document.getElementById('btn-share-save-album');
      const elBtnSharePostNote = document.getElementById('btn-share-post-note');
      const elBtnShareCopyText = document.getElementById('btn-share-copy-text');
      const elShareNoteMetaBox = document.getElementById('share-note-meta-box');
      const elShareNoteTitlePreview = document.getElementById('share-note-title-preview');
      const elShareNoteTitleText = document.getElementById('share-note-title-text');
      const elShareNoteContentPreview = document.getElementById('share-note-content-preview');


      function updateBannerDom(bannerEl, prov, meta) {
        if (!bannerEl || !prov) return;
        let refs = bannerEl._refs;
        if (!refs) {
          bannerEl.classList.add('is-postcard');
          bannerEl.innerHTML = '';

          const airmail = document.createElement('div');
          airmail.className = 'pc-airmail-bar';

          const frame = document.createElement('div');
          frame.className = 'pc-frame';

          const imgBox = document.createElement('div');
          imgBox.className = 'pc-img-box';

          let media;
          if (isPixelBuild()) {
            media = document.createElement('canvas');
            media.className = 'teaser-px-cv';
            media.width = 192;
            media.height = 108;
            media.style.cssText = 'width:100%;height:100%;display:block;image-rendering:pixelated;';
          } else {
            media = document.createElement('img');
            media.decoding = 'async';
            media.style.imageRendering = 'pixelated';
          }

          const postmark = document.createElement('div');
          postmark.className = 'pc-postmark';
          postmark.innerHTML = '<span>CHINA</span><span>TRAVEL</span><span>POST</span>';

          imgBox.appendChild(media);
          imgBox.appendChild(postmark);
          frame.appendChild(imgBox);

          const body = document.createElement('div');
          body.className = 'pc-body';

          const left = document.createElement('div');
          left.className = 'pc-left';

          const cityRow = document.createElement('div');
          cityRow.className = 'pc-city-row';
          const cityName = document.createElement('span');
          cityName.className = 'pc-city-name';
          const provName = document.createElement('span');
          provName.className = 'pc-prov-name';
          cityRow.appendChild(cityName);
          cityRow.appendChild(provName);

          const landmark = document.createElement('div');
          landmark.className = 'pc-landmark';

          const note = document.createElement('div');
          note.className = 'pc-note';

          left.appendChild(cityRow);
          left.appendChild(landmark);
          left.appendChild(note);

          const stampBox = document.createElement('div');
          stampBox.className = 'pc-stamp-box';
          const stampIcon = document.createElement('span');
          stampIcon.style.fontSize = '15px';
          stampIcon.textContent = '📮';
          const stampTag = document.createElement('span');
          stampTag.style.cssText = 'font-size:9px;font-weight:900;color:#E11D48;margin-top:2px;';
          stampTag.textContent = '16-BIT';
          const stampCode = document.createElement('span');
          stampCode.style.cssText = 'font-size:9px;font-family:monospace;font-weight:800;color:#881337;';
          stampBox.appendChild(stampIcon);
          stampBox.appendChild(stampTag);
          stampBox.appendChild(stampCode);

          body.appendChild(left);
          body.appendChild(stampBox);

          bannerEl.appendChild(airmail);
          bannerEl.appendChild(frame);
          bannerEl.appendChild(body);
          refs = bannerEl._refs = { media, cityName, provName, landmark, note, stampCode };
        }
        if (isPixelBuild()) {
          const pxKey = prov.artKey || prov.cityKey || prov.id;
          refs.media.dataset.pxkey = pxKey;
          if (isPixelEngine()) {
            pixelRenderFrame(refs.media, pxKey, performance.now() * 0.001);
          } else {
            ensurePixelEngineLoaded();
          }
        } else if (prov.img) {
          if (refs.media.getAttribute('src') !== prov.img) refs.media.src = prov.img;
          refs.media.alt = prov.city;
        }
        refs.cityName.textContent = prov.city;
        refs.provName.textContent = ' · ' + prov.name;
        refs.landmark.textContent = '📍 ' + prov.landmark;
        refs.note.textContent = prov.cityReason;
        refs.stampCode.textContent = (meta && meta.code) || prov.code || 'CHN';
      }

      const elTeaserTitleLabel = document.getElementById('teaser-title-label');
      const elTeaserModeHint = document.getElementById('teaser-mode-hint');
      const elTeaserRankLabel = document.getElementById('teaser-rank-label');
      const elTreasureModeBtns = Array.from(document.querySelectorAll('[data-treasure-mode]'));
      const elTeaserArtBanner = document.getElementById('teaser-art-banner');
      const elTeaserSpecRow = document.getElementById('teaser-spec-row');
      const elBtnOpenTreasure = document.getElementById('btn-open-treasure');
      const elTcArtBanner = document.getElementById('tc-art-banner');

      function stepTreasureCity(delta) {
        sfxClick();
        const total = (state.treasureQueue && state.treasureQueue.length) ? state.treasureQueue.length : TREASURE_CITIES.length;
        state.treasureIdx = (state.treasureIdx + delta + total) % total;
        renderTreasureCard();
      }

      function bindHorizontalSwipe(el, onLeft, onRight) {
        let sx = 0, sy = 0, dragging = false;
        el.addEventListener('touchstart', (e) => {
          if (!e.touches || !e.touches[0]) return;
          sx = e.touches[0].clientX;
          sy = e.touches[0].clientY;
        }, { passive: true });
        el.addEventListener('touchend', (e) => {
          if (!e.changedTouches || !e.changedTouches[0]) return;
          const dx = e.changedTouches[0].clientX - sx;
          const dy = e.changedTouches[0].clientY - sy;
          if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.2) {
            if (dx < 0) onLeft();
            else onRight();
          }
        }, { passive: true });
        el.addEventListener('mousedown', (e) => {
          if (e.button !== 0 || (e.target && e.target.closest('button'))) return;
          dragging = true; sx = e.clientX; sy = e.clientY;
        });
        window.addEventListener('mouseup', (e) => {
          if (!dragging) return;
          dragging = false;
          const dx = e.clientX - sx;
          const dy = e.clientY - sy;
          if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.2) {
            if (dx < 0) onLeft();
            else onRight();
          }
        });
      }

      const elTabPostcard = document.getElementById('tab-postcard');
      const elRealPostcard = document.getElementById('real-postcard-wrap');
      const elBtnDownloadTicket = document.getElementById('btn-download-ticket');

      // 地理/气候大区强反差矩阵（0 = 同区，1 = 最强南北/干湿/地貌反差）
      const REGION_CN = {
        N: '华北', NE: '东北', NW: '西北', E: '华东', C: '华中', S: '华南', SW: '西南'
      };
      const REGION_CONTRAST = {
        N:  { N: 0.00, NE: 0.20, NW: 0.35, C: 0.45, E: 0.65, SW: 0.95, S: 1.00 },
        NE: { NE: 0.00, N: 0.20, NW: 0.45, C: 0.55, E: 0.75, SW: 0.95, S: 1.00 },
        NW: { NW: 0.00, N: 0.30, NE: 0.50, C: 0.65, SW: 0.75, E: 0.95, S: 1.00 },
        E:  { E: 0.00, C: 0.30, S: 0.45, N: 0.60, SW: 0.85, NE: 0.95, NW: 1.00 },
        C:  { C: 0.00, E: 0.35, N: 0.50, SW: 0.55, S: 0.80, NE: 0.95, NW: 1.00 },
        S:  { S: 0.00, E: 0.35, C: 0.50, SW: 0.65, N: 0.85, NE: 1.00, NW: 1.00 },
        SW: { SW: 0.00, C: 0.35, NW: 0.55, S: 0.75, N: 0.85, E: 0.95, NE: 1.00 }
      };

      function hashSessionJitter(seed, key) {
        let h = ((Number(seed) || 1337) ^ 2166136261) >>> 0;
        const s = String(key || '');
        for (let i = 0; i < s.length; i++) {
          h ^= s.charCodeAt(i);
          h = Math.imul(h, 16777619) >>> 0;
        }
        return (h % 10000) / 10000;
      }

      function buildTreasureQueue(fullRanked, mode, seed, excludeProvId) {
        const useMode = mode === 'same' ? 'same' : 'opposite';
        const rankMap = {};
        const probMap = {};
        (fullRanked || []).forEach((p, idx) => {
          rankMap[p.id] = idx;
          probMap[p.id] = (p.rawProb !== undefined ? p.rawProb : p.prob) || 0;
        });

        // 同频老家模式：按精神籍贯顺位从高到低排列
        if (useMode === 'same') {
          return [...TREASURE_CITIES].sort((a, b) => {
            const ra = (rankMap[a.provId] !== undefined) ? rankMap[a.provId] : 99;
            const rb = (rankMap[b.provId] !== undefined) ? rankMap[b.provId] : 99;
            if (ra !== rb) return ra - rb;
            return a.no - b.no;
          });
        }

        // 反差逃离模式（1B）：低概率反差 + 地理大区强反差加权 + 同局稳定防扎堆轮播
        const top1 = fullRanked && fullRanked[0] ? fullRanked[0] : null;
        const top2 = fullRanked && fullRanked[1] ? fullRanked[1] : null;
        const top1Raw = top1 ? ((top1.rawProb !== undefined ? top1.rawProb : top1.prob) || 0) : 0;
        const top2Raw = top2 ? ((top2.rawProb !== undefined ? top2.rawProb : top2.prob) || 0) : 0;
        const top1Prob = Math.max(0.08, top1Raw || 0.25);
        const r1 = (top1 && PROV_MAP[top1.id]) ? PROV_MAP[top1.id].region : 'E';
        const r2 = (top2 && PROV_MAP[top2.id]) ? PROV_MAP[top2.id].region : r1;
        const w2 = (top2 && top2Raw >= 0.14) ? 0.22 : 0;

        const provScoreMap = {};
        PROVINCES.forEach(p => {
          const idx = (rankMap[p.id] !== undefined) ? rankMap[p.id] : 33;
          const prob = (probMap[p.id] !== undefined) ? probMap[p.id] : 0;
          // 按真实后验概率比值计算“不像程度”，避免低概率尾部因数组下标顺序扎堆
          const lowProbScore = 1 - Math.min(1, Math.pow(Math.max(0, prob) / top1Prob, 0.42));
          const c1 = (REGION_CONTRAST[r1] && REGION_CONTRAST[r1][p.region] !== undefined) ? REGION_CONTRAST[r1][p.region] : 0.5;
          const c2 = (REGION_CONTRAST[r2] && REGION_CONTRAST[r2][p.region] !== undefined) ? REGION_CONTRAST[r2][p.region] : c1;
          const regContrast = (1 - w2) * c1 + w2 * c2;
          const jitter = hashSessionJitter(seed, p.id);
          let penalty = 0;
          if (excludeProvId && p.id === excludeProvId) penalty += 2.5;
          if (top1 && p.id === top1.id) penalty += 2.0;
          else if (idx < 3) penalty += 0.55 * ((3 - idx) / 3);
          provScoreMap[p.id] = 0.62 * regContrast + 0.38 * lowProbScore + 0.28 * jitter - penalty;
        });

        // 按省分组并对省内 3 城做会话内稳定打散，再跨省轮转交错，横滑每张都换新省份
        const byProv = new Map();
        TREASURE_CITIES.forEach(c => {
          if (!byProv.has(c.provId)) byProv.set(c.provId, []);
          byProv.get(c.provId).push(c);
        });
        const sortedProvIds = Array.from(byProv.keys()).sort((a, b) => (provScoreMap[b] || 0) - (provScoreMap[a] || 0));
        sortedProvIds.forEach(pid => {
          byProv.get(pid).sort((a, b) => hashSessionJitter(seed + 97, b.id) - hashSessionJitter(seed + 97, a.id));
        });

        const interleaved = [];
        let maxLen = 0;
        sortedProvIds.forEach(pid => { maxLen = Math.max(maxLen, byProv.get(pid).length); });
        for (let round = 0; round < maxLen; round++) {
          sortedProvIds.forEach(pid => {
            const list = byProv.get(pid);
            if (list[round]) interleaved.push(list[round]);
          });
        }
        return interleaved;
      }

      function syncTreasureModeUI() {
        const isOpposite = state.treasureMode !== 'same';
        elTreasureModeBtns.forEach(btn => {
          const active = (btn.dataset.treasureMode === (isOpposite ? 'opposite' : 'same'));
          btn.classList.toggle('active', active);
          btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        if (elTeaserTitleLabel) {
          elTeaserTitleLabel.textContent = isOpposite ? '🔄 你的天选反差城' : '✨ 你的同频天选城';
        }
      }

      function setTreasureMode(mode) {
        const nextMode = mode === 'same' ? 'same' : 'opposite';
        if (state.treasureMode === nextMode) return;
        sfxClick();
        state.treasureMode = nextMode;
        if (state.dnaResult && state.dnaResult.fullRanked) {
          state.treasureQueue = buildTreasureQueue(state.dnaResult.fullRanked, state.treasureMode, state.treasureSeed, state.realProvId);
        }
        state.treasureIdx = 0;
        syncTreasureModeUI();
        renderTreasureCard();
        showToast(nextMode === 'same' ? '🏡 已切换「同频老家」推荐' : '🔄 已切换「反差逃离」推荐');
      }

      const STATION_NAME_MAP = {
        '箭扣长城': '怀柔', '庄王府': '天津', '邯郸涉县': '涉县', '潘家口': '迁西',
        '承德坝上': '承德', '门头沟爨底下': '门头沟', '长治/高平/晋城': '长治',
        '衢州廿八都': '衢州', '歙县/绩溪': '歙县', '潮州/汕头': '潮汕',
        '梅州松口': '梅州', '稻城亚丁': '稻城', '川西小环线': '康定',
        '麦理浩径': '西贡', '大三巴': '中国澳门'
      };
      function formatTrainStation(cityName, explicitStation) {
        if (explicitStation) return explicitStation;
        const base = STATION_NAME_MAP[cityName] || String(cityName || '').split('/')[0];
        return base.endsWith('站') ? base : base + '站';
      }
      // 按《整理说明》常见民航/临近机场接驳口径，优先读取各目的地 hasAirport 字段；此集合留作后续无民航接驳目的地的兜底
      const NO_AIRPORT_IDS = new Set([]);
      function cityHasAirport(cityObj) {
        if (cityObj && typeof cityObj.hasAirport === 'boolean') return cityObj.hasAirport;
        const key = cityObj && (cityObj.cityKey || cityObj.artKey || cityObj.id);
        return !NO_AIRPORT_IDS.has(key);
      }

      function getCurrentTreasureProv() {
        const q = (state.treasureQueue && state.treasureQueue.length) ? state.treasureQueue : TREASURE_CITIES;
        const item = q[state.treasureIdx % q.length];
        return Object.assign({}, item, {
          cityKey: item.id,
          id: item.provId,
          name: item.provName,
          cityReason: item.reason,
          hasAirport: cityHasAirport(item)
        });
      }

      // ===== 精神籍贯刮刮奖 & 天选之城盲盒弹票控制 =====
      const elResDnaHeroBox = document.getElementById('res-dna-hero-box');
      const elTeaserStage = document.getElementById('teaser-card-stage');
      const elTeaserLockCover = document.getElementById('teaser-lock-cover');

      const elScratchModal = document.getElementById('scratch-modal');
      const elScratchTitle = document.getElementById('scratch-title');
      const elScratchStage = document.getElementById('scratch-stage');
      const elScratchSlot = document.getElementById('scratch-report-slot');
      const elScratchCanvas = document.getElementById('scratch-canvas');
      const elScratchGuide = document.getElementById('scratch-guide');
      const elBtnScratchReveal = document.getElementById('btn-scratch-reveal');
      const elBtnScratchContinue = document.getElementById('btn-scratch-continue');

      const elTicketPopModal = document.getElementById('ticket-pop-modal');
      const elTicketPopTitle = document.getElementById('ticket-pop-title');
      const elTicketPopSub = document.getElementById('ticket-pop-sub');
      const elTicketPopStage = document.getElementById('ticket-pop-stage');
      const elTicketPopSlot = document.getElementById('ticket-pop-slot');
      const elBtnTicketPopDetail = document.getElementById('btn-ticket-pop-detail');
      const elBtnTicketPopClose = document.getElementById('btn-ticket-pop-close');

      const scratchState = {
        active: false,
        revealed: false,
        drawing: false,
        lastPt: null,
        lastCheckAt: 0,
        cssW: 340,
        cssH: 210
      };

      function syncTeaserLockState() {
        if (!elTeaserStage) return;
        elTeaserStage.classList.remove('is-locked');
        if (elTeaserRankLabel) {
          elTeaserRankLabel.textContent = '左右滑换城 ›';
        }
      }

      function drawScratchFoil(canvas, cssW, cssH) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.max(1, Math.round(cssW * dpr));
        canvas.height = Math.max(1, Math.round(cssH * dpr));
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.globalCompositeOperation = 'source-over';

        // 银灰香槟金属刮刮漆底色
        const bg = ctx.createLinearGradient(0, 0, cssW, cssH);
        bg.addColorStop(0, '#CBD5E1');
        bg.addColorStop(0.28, '#E8EEF5');
        bg.addColorStop(0.52, '#C2CCD8');
        bg.addColorStop(0.76, '#F1F5F9');
        bg.addColorStop(1, '#B8C4D4');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, cssW, cssH);

        // 斜向拉丝金属反光纹
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
        ctx.lineWidth = 10;
        for (let x = -cssH; x < cssW + cssH; x += 28) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x + cssH * 0.65, cssH);
          ctx.stroke();
        }
        ctx.restore();

        // 细颗粒涂层质感
        ctx.fillStyle = 'rgba(71, 85, 105, 0.08)';
        for (let i = 0; i < 220; i++) {
          const rx = ((i * 73) % 997) / 997 * cssW;
          const ry = ((i * 191) % 991) / 991 * cssH;
          ctx.fillRect(rx, ry, 2, 2);
        }

        // 内框票券虚线边
        ctx.save();
        ctx.strokeStyle = 'rgba(100, 116, 139, 0.42)';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([6, 5]);
        ctx.strokeRect(12, 12, cssW - 24, cssH - 24);
        ctx.restore();
      }

      function calcScratchRatio(canvas) {
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        const { width, height } = canvas;
        if (!width || !height) return 0;
        const data = ctx.getImageData(0, 0, width, height).data;
        let cleared = 0, total = 0;
        // 抽样步长 16 像素，极低开销（<0.3ms）
        for (let i = 3; i < data.length; i += 64) {
          total++;
          if (data[i] < 32) cleared++;
        }
        return total ? cleared / total : 0;
      }

      function completeScratchReveal() {
        if (!scratchState.active || scratchState.revealed) return;
        scratchState.revealed = true;
        scratchState.drawing = false;
        scratchState.lastPt = null;
        elScratchCanvas.classList.add('faded');
        elScratchGuide.classList.add('gone');
        elScratchStage.classList.remove('revealed');
        void elScratchStage.offsetWidth;
        elScratchStage.classList.add('revealed');

        elScratchTitle.textContent = '✨ 你的精神籍贯已揭晓';
        elBtnScratchReveal.classList.add('hidden');
        elBtnScratchContinue.classList.remove('hidden');
        sfxReveal();
        fireLocalConfetti();
      }

      function openScratchReveal() {
        if (scratchCloseTimer) {
          clearTimeout(scratchCloseTimer);
          scratchCloseTimer = null;
        }
        if (!elScratchModal || !elScratchSlot || !elScratchCanvas || !elResDnaHeroBox) {
          sfxReveal();
          fireLocalConfetti();
          return;
        }
        scratchState.active = true;
        scratchState.revealed = false;
        scratchState.drawing = false;
        scratchState.lastPt = null;
        scratchState.lastCheckAt = 0;

        // 复用已渲染好的精神籍贯核心报告块（去除重复 id）
        const clone = elResDnaHeroBox.cloneNode(true);
        clone.removeAttribute('id');
        clone.querySelectorAll('[id]').forEach(node => node.removeAttribute('id'));
        elScratchSlot.innerHTML = '';
        elScratchSlot.appendChild(clone);

        elScratchTitle.textContent = '🪙 刮开你的精神籍贯';
        elScratchStage.classList.remove('revealed');
        elScratchCanvas.classList.remove('faded');
        elScratchGuide.classList.remove('gone');
        elBtnScratchReveal.classList.remove('hidden');
        elBtnScratchContinue.classList.add('hidden');
        elScratchModal.classList.remove('hidden', 'closing');

        requestAnimationFrame(() => {
          const w = Math.max(260, Math.round(elScratchStage.offsetWidth || 340));
          const h = Math.max(190, Math.round(elScratchStage.offsetHeight || 210));
          scratchState.cssW = w;
          scratchState.cssH = h;
          drawScratchFoil(elScratchCanvas, w, h);
        });
      }

      function closeScratchReveal(immediate) {
        if (!elScratchModal) return;
        if (scratchCloseTimer) {
          clearTimeout(scratchCloseTimer);
          scratchCloseTimer = null;
        }
        stopConfetti();
        scratchState.active = false;
        scratchState.drawing = false;
        scratchState.lastPt = null;
        if (immediate) {
          elScratchModal.classList.add('hidden');
          elScratchModal.classList.remove('closing');
          return;
        }
        sfxClick();
        elScratchModal.classList.add('closing');
        scratchCloseTimer = setTimeout(() => {
          scratchCloseTimer = null;
          elScratchModal.classList.add('hidden');
          elScratchModal.classList.remove('closing');
        }, 260);
      }

      function openTicketPopModal() {
        if (ticketPopCloseTimer) {
          clearTimeout(ticketPopCloseTimer);
          ticketPopCloseTimer = null;
        }
        const prov = getCurrentTreasureProv();
        state.teaserUnlocked = true;
        syncTeaserLockState();
        if (!elTicketPopModal || !elTicketPopSlot || !prov) return;

        // 复用已填充真实数据的登机牌或火车票节点（移除重复 id）
        const srcEl = prov.hasAirport ? elRealBoarding : elRealTrain;
        const clone = srcEl.cloneNode(true);
        clone.removeAttribute('id');
        clone.classList.remove('hidden', 'animate-card');
        clone.querySelectorAll('[id]').forEach(node => node.removeAttribute('id'));
        elTicketPopSlot.innerHTML = '';
        elTicketPopSlot.appendChild(clone);

        // 克隆节点后主动补绘 A 版像素风景画布（cloneNode 不会复制 canvas 像素）
        if (isPixelBuild()) {
          const clonedCv = clone.querySelector('canvas.ticket-scenery-media');
          if (clonedCv) {
            const pxKey = prov.artKey || prov.cityKey;
            if (isPixelEngine()) {
              pixelRenderFrame(clonedCv, pxKey, performance.now() * 0.001);
            } else {
              ensurePixelEngineLoaded().then(ok => {
                if (ok && clonedCv.isConnected) {
                  pixelRenderFrame(clonedCv, pxKey, performance.now() * 0.001);
                  syncPixelAnimState();
                }
              });
            }
          }
        }

        const modePrefix = state.treasureMode === 'same' ? '你的同频天选城' : '你的天选反差城';
        if (prov.hasAirport) {
          elTicketPopTitle.textContent = `✈️ ${modePrefix} · 【${prov.city}】`;
          elTicketPopSub.textContent = '';
          elTicketPopSub.classList.add('hidden');
        } else {
          elTicketPopTitle.textContent = `🚂 ${modePrefix} · 【${prov.city}】`;
          elTicketPopSub.textContent = '该城无民航机场 · 已开出直达精神专列';
          elTicketPopSub.classList.remove('hidden');
        }

        elTicketPopStage.classList.remove('revealed');
        void elTicketPopStage.offsetWidth;
        elTicketPopStage.classList.add('revealed');
        elTicketPopModal.classList.remove('hidden', 'closing');
        syncPixelAnimState();
        sfxReveal();
        fireLocalConfetti();
      }

      function closeTicketPopModal(immediate) {
        if (!elTicketPopModal) return;
        if (ticketPopCloseTimer) {
          clearTimeout(ticketPopCloseTimer);
          ticketPopCloseTimer = null;
        }
        stopConfetti();
        const modalCv = elTicketPopSlot ? elTicketPopSlot.querySelector('canvas.ticket-scenery-media') : null;
        if (modalCv) pixelStop(modalCv);
        if (immediate) {
          elTicketPopModal.classList.add('hidden');
          elTicketPopModal.classList.remove('closing');
          syncPixelAnimState();
          return;
        }
        sfxClick();
        elTicketPopModal.classList.add('closing');
        ticketPopCloseTimer = setTimeout(() => {
          ticketPopCloseTimer = null;
          elTicketPopModal.classList.add('hidden');
          elTicketPopModal.classList.remove('closing');
          syncPixelAnimState();
        }, 240);
      }

      function scratchAtPoint(clientX, clientY, isStart) {
        if (!scratchState.active || scratchState.revealed) return;
        const rect = elScratchCanvas.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const x = (clientX - rect.left) * (scratchState.cssW / rect.width);
        const y = (clientY - rect.top) * (scratchState.cssH / rect.height);
        const ctx = elScratchCanvas.getContext('2d', { willReadFrequently: true });
        ctx.save();
        ctx.globalCompositeOperation = 'destination-out';
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.lineWidth = 44;
        ctx.beginPath();
        if (isStart || !scratchState.lastPt) {
          ctx.arc(x, y, 22, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.moveTo(scratchState.lastPt.x, scratchState.lastPt.y);
          ctx.lineTo(x, y);
          ctx.stroke();
        }
        ctx.restore();
        scratchState.lastPt = { x, y };
        elScratchGuide.classList.add('gone');

        const now = performance.now();
        if (now - scratchState.lastCheckAt > 110) {
          scratchState.lastCheckAt = now;
          if (calcScratchRatio(elScratchCanvas) >= 0.42) {
            completeScratchReveal();
          }
        }
      }

      if (elScratchCanvas) {
        elScratchCanvas.addEventListener('pointerdown', (e) => {
          if (!scratchState.active || scratchState.revealed) return;
          e.preventDefault();
          scratchState.drawing = true;
          try { elScratchCanvas.setPointerCapture(e.pointerId); } catch (_) {}
          scratchAtPoint(e.clientX, e.clientY, true);
        });
        elScratchCanvas.addEventListener('pointermove', (e) => {
          if (!scratchState.drawing || scratchState.revealed) return;
          e.preventDefault();
          scratchAtPoint(e.clientX, e.clientY, false);
        });
        const endScratch = () => {
          if (!scratchState.drawing) return;
          scratchState.drawing = false;
          scratchState.lastPt = null;
          if (scratchState.active && !scratchState.revealed && calcScratchRatio(elScratchCanvas) >= 0.42) {
            completeScratchReveal();
          }
        };
        elScratchCanvas.addEventListener('pointerup', endScratch);
        elScratchCanvas.addEventListener('pointercancel', endScratch);
      }
      if (elBtnScratchReveal) elBtnScratchReveal.addEventListener('click', completeScratchReveal);
      if (elBtnScratchContinue) elBtnScratchContinue.addEventListener('click', () => closeScratchReveal(false));

      if (elTeaserLockCover) elTeaserLockCover.addEventListener('click', openTicketPopModal);
      if (elBtnTicketPopClose) elBtnTicketPopClose.addEventListener('click', () => closeTicketPopModal(false));
      if (elTicketPopModal) elTicketPopModal.addEventListener('click', (e) => { if (e.target === elTicketPopModal) closeTicketPopModal(false); });
      if (elBtnTicketPopDetail) {
        elBtnTicketPopDetail.addEventListener('click', () => {
          closeTicketPopModal(true);
          sfxClick();
          renderTreasureCard();
          switchView('treasure');
        });
      }

      function applyTicketType(type) {
        state.ticketType = type;
        elRealPostcard.classList.toggle('hidden', type !== 'postcard');
        elRealBoarding.classList.toggle('hidden', type !== 'boarding');
        elRealTrain.classList.toggle('hidden', type !== 'train');
        if (elTcArtBanner) elTcArtBanner.classList.add('hidden');
        elTabPostcard.className = 'ticket-tab' + (type === 'postcard' ? ' active-postcard' : '');
        elTabBoarding.className = 'ticket-tab' + (type === 'boarding' ? ' active-boarding' : '');
        elTabTrain.className = 'ticket-tab' + (type === 'train' ? ' active-train' : '');
        if (elBtnDownloadTicket) {
          const dlLabels = {
            postcard: '📝 发笔记 / 保存明信片',
            boarding: '📝 发笔记 / 保存登机牌',
            train: '📝 发笔记 / 保存火车票'
          };
          elBtnDownloadTicket.textContent = dlLabels[type] || '📝 发笔记 / 保存明信片';
        }
        syncPixelAnimState();
        if (state.view === 'treasure' && state.dnaResult) {
          scheduleSharePrewarm('ticket');
        }
      }

      function renderTicketSceneryMedia(prov) {
        const pxKey = prov.artKey || prov.cityKey;
        const sceneryLabel = `📍 ${prov.city} · ${prov.landmark}`;
        const bpTag = document.getElementById('bp-scenery-tag');
        const trTag = document.getElementById('tr-scenery-tag');
        if (bpTag) bpTag.textContent = sceneryLabel;
        if (trTag) trTag.textContent = sceneryLabel;

        if (isPixelBuild()) {
          const canvases = [elPcCanvas, elBpSceneryCanvas, elTrSceneryCanvas].filter(Boolean);
          if (isPixelEngine()) {
            const nowSec = performance.now() * 0.001;
            canvases.forEach(cv => {
              pixelRenderFrame(cv, pxKey, nowSec);
            });
          } else {
            ensurePixelEngineLoaded();
          }
        } else {
          ['pc-pixel-img', 'bp-scenery-img', 'tr-scenery-img'].forEach(id => {
            const im = document.getElementById(id);
            if (im && im.getAttribute('src') !== prov.img) {
              im.src = prov.img;
              im.alt = `${prov.city} · ${prov.landmark}`;
            }
          });
        }
      }

      function renderTreasureCard() {
        const prov = getCurrentTreasureProv();
        const meta = { code: prov.code || 'CHN', py: prov.py || 'CHINA', gate: (CITY_META[prov.id] && CITY_META[prov.id].gate) || 'B08' };
        const totalPool = (state.treasureQueue && state.treasureQueue.length) ? state.treasureQueue.length : TREASURE_CITIES.length;
        const rankNum = (state.treasureIdx % totalPool) + 1;
        preloadSwipeWindow();

        // 统一填充明信片、登机牌、火车票的城市风景画布/高清图
        renderTicketSceneryMedia(prov);
        document.getElementById('pc-city-name').textContent = prov.city;
        document.getElementById('pc-prov-name').textContent = ' · ' + prov.name;
        document.getElementById('pc-landmark').textContent = '📍 ' + prov.landmark;
        document.getElementById('pc-note').textContent = prov.cityReason;
        document.getElementById('pc-stamp-code').textContent = meta.code;

        // 填充拟真登机牌
        document.getElementById('bp-flight-no').textContent = `FLIGHT XH${3400 + rankNum}`;
        document.getElementById('bp-dest-code').textContent = meta.code;
        document.getElementById('bp-dest-cn').textContent = `${prov.city} · ${prov.name}`;
        document.getElementById('bp-gate').textContent = meta.gate;
        const bpSeasonEl = document.getElementById('bp-season');
        if (bpSeasonEl) bpSeasonEl.textContent = prov.season;
        document.getElementById('bp-etkt').textContent = `999-2026${String(rankNum).padStart(2, '0')}88${prov.id}`;

        // 填充拟真火车票
        document.getElementById('tr-serial').textContent = `K2026${prov.id}088520`;
        document.getElementById('tr-train-no').textContent = `K52${rankNum}次`;
        const trDestStationEl = document.getElementById('tr-dest-station');
        const trDestText = formatTrainStation(prov.city, prov.trainStation);
        trDestStationEl.textContent = trDestText;
        trDestStationEl.className = 'tr-st-name' + (
          trDestText.length >= 9 ? ' tr-st-xs' :
          trDestText.length >= 7 ? ' tr-st-sm' :
          trDestText.length >= 5 ? ' tr-st-md' : ''
        );
        document.getElementById('tr-dest-py').textContent = meta.py;
        document.getElementById('tr-season-note').textContent = `推荐出行：${prov.season}`;

        // 填充下方详情与特产
        elTcCityName.textContent = prov.city;
        elTcProvName.textContent = ' · ' + prov.name;
        elTcSeason.textContent = '🌤️ ' + prov.season;
        elTcReason.textContent = prov.cityReason;

        // 原地复用一级结果页预告卡像素明信片 DOM
        updateBannerDom(elTeaserArtBanner, prov, meta);
        if (elTcArtBanner) elTcArtBanner.classList.add('hidden');
        if (elBtnOpenTreasure) {
          elBtnOpenTreasure.textContent = prov.hasAirport
            ? '✈️ 拆开你的天选之城机票 ›'
            : '🚂 拆开你的天选之城车票 ›';
        }

        syncTreasureModeUI();
        if (elTeaserModeHint) {
          const isOpposite = state.treasureMode !== 'same';
          if (isOpposite) {
            const top1 = (!state.isMysteryEnding && state.dnaResult && state.dnaResult.items && state.dnaResult.items[0]) ? state.dnaResult.items[0] : null;
            const destReg = (PROV_MAP[prov.id] && REGION_CN[PROV_MAP[prov.id].region]) ? REGION_CN[PROV_MAP[prov.id].region] : '远方';
            elTeaserModeHint.textContent = (top1 && PROV_MAP[top1.id])
              ? `骨子里偏${top1.name} · 去${destReg}换种活法`
              : `跨大区盲盒反差 · 去${destReg}换种活法`;
          } else {
            elTeaserModeHint.textContent = '按你的精神籍贯高匹配度推荐';
          }
        }
        elTeaserRankLabel.textContent = '左右滑换城 ›';

        elTeaserSpecRow.innerHTML = '';
        prov.specs.forEach(sp => {
          const chip = document.createElement('div');
          chip.className = 'teaser-spec-chip';
          chip.innerHTML = `<span>🛍️ ${sp.name}</span><span class="teaser-spec-price">${sp.price}</span>`;
          elTeaserSpecRow.appendChild(chip);
        });

        elTcSpecGrid.innerHTML = '';
        prov.specs.forEach(sp => {
          const card = document.createElement('div');
          card.className = 'specialty-card';
          card.innerHTML = `
            <div>
              <div class="spec-name">${sp.name}</div>
              <p class="spec-desc">${sp.desc}</p>
            </div>
            <div class="spec-meta"><span>${sp.price}</span><span>🔥 必尝</span></div>
          `;
          elTcSpecGrid.appendChild(card);
        });

        elTcItinerary.innerHTML = '';
        prov.itin.forEach((line, i) => {
          const row = document.createElement('div');
          row.className = 'itin-row';
          row.innerHTML = `<span class="day-tag">Day ${i + 1}</span><span>${line}</span>`;
          elTcItinerary.appendChild(row);
        });

        applyTicketType(state.ticketType);
      }

      function renderResult() {
        const { items, othersPct, othersTop3 } = state.dnaResult;
        const persona = state.personaResult;

        elResRarityBadge.textContent = persona.rarity;
        if (state.isMysteryEnding) {
          elResFormula.innerHTML = '<span class="dna-formula-mystery">100% 神秘地球公民</span>';
        } else {
          const top3 = items.slice(0, 3);
          elResFormula.innerHTML = top3.map((it, idx) => (
            idx === 0
              ? `<span class="dna-formula-main">${it.pct}% ${it.name}</span>`
              : `<span class="dna-formula-seg"><span class="dna-formula-plus">+</span><span class="dna-formula-sub">${it.pct}% ${it.name}</span></span>`
          )).join('');
        }
        elResPersona.textContent = persona.title;
        elResDesc.textContent = persona.desc;

        elResStacked.innerHTML = '';
        items.forEach((item, idx) => {
          const seg = document.createElement('div');
          seg.style.width = item.pct + '%';
          seg.style.backgroundColor = BAR_COLORS[idx];
          elResStacked.appendChild(seg);
        });
        if (othersPct > 0) {
          const seg = document.createElement('div');
          seg.style.width = othersPct + '%';
          seg.style.backgroundColor = '#94A3B8';
          elResStacked.appendChild(seg);
        }

        elResBreakdown.innerHTML = '';
        items.forEach((item, idx) => {
          const row = document.createElement('div');
          row.className = 'breakdown-row';
          row.innerHTML = `
            <div class="breakdown-left">
              <span style="width:10px;height:10px;border-radius:999px;background:${BAR_COLORS[idx]};flex-shrink:0;"></span>
              <span style="font-size:14px;font-weight:900;color:var(--ink);flex-shrink:0;">${item.name}</span>
              <span style="font-size:11.5px;color:var(--muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${item.trait}</span>
            </div>
            <span style="font-size:14px;font-weight:900;color:${BAR_COLORS[idx]};margin-left:8px;flex-shrink:0;">${item.pct}%</span>
          `;
          elResBreakdown.appendChild(row);
        });
        if (othersPct > 0) {
          const othersNames = (othersTop3 && othersTop3.length) ? othersTop3.map(p => p.name).join('、') : '';
          const othersSub = othersNames ? `含 ${othersNames} 等` : '其他 31 省综合占比';
          const row = document.createElement('div');
          row.className = 'breakdown-row';
          row.innerHTML = `
            <div class="breakdown-left">
              <span style="width:10px;height:10px;border-radius:999px;background:#94A3B8;flex-shrink:0;"></span>
              <span style="font-size:14px;font-weight:900;color:var(--ink);flex-shrink:0;">其余省份</span>
              <span style="font-size:11.5px;color:var(--muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${othersSub}</span>
            </div>
            <span style="font-size:14px;font-weight:900;color:#64748B;margin-left:8px;flex-shrink:0;">${othersPct}%</span>
          `;
          elResBreakdown.appendChild(row);
        }
        elResTags.innerHTML = '';
        const clueList = (state.decisiveClues && state.decisiveClues.length) ? state.decisiveClues : state.history.slice(0, 6);
        clueList.forEach(item => {
          const cat = CATEGORIES[item.question.category] || CATEGORIES.dialect;
          const span = document.createElement('span');
          span.className = 'mini-pill ' + cat.pill;
          span.textContent = '#' + item.tag;
          elResTags.appendChild(span);
        });

        renderTreasureCard();
        syncTeaserLockState();
        scheduleSharePrewarm('dna');

        if (!state.feedbackSubmitted) {
          elFbActions.classList.remove('hidden');
          elFbPicker.classList.add('hidden');
          elFbDone.classList.add('hidden');
        }
      }

      function recordFeedback(realProvId, isHit) {
        state.history.forEach(item => {
          if (item.isFallback) return;
          const qId = item.question.id;
          const optId = item.optId || (item.question.options[item.optIdx] && item.question.options[item.optIdx].id) || String(item.optIdx);
          const key = `${qId}:${optId}:${realProvId}`;
          learnedData[key] = Math.min(3, (Number(learnedData[key]) || 0) + 0.25);
        });
        provincePriors[realProvId] = Math.min(4, (Number(provincePriors[realProvId]) || 0) + 0.25);
        invalidateQuestionBankCache();
        saveStorage();
        updateStats();

        state.feedbackSubmitted = true;
        elFbActions.classList.add('hidden');
        elFbPicker.classList.add('hidden');
        elFbDone.classList.remove('hidden');

        state.realProvId = realProvId;
        const pName = PROV_MAP[realProvId].name;
        elFbDone.textContent = isHit
          ? `🎉 盖章成功！已为你记住【${pName}】的老家印记`
          : `✅ 已为你记住【${pName}】的老家印记，反差推荐已避开老家！`;

        if (!isHit && state.dnaResult && state.dnaResult.fullRanked) {
          if (state.treasureMode !== 'same') {
            state.treasureQueue = buildTreasureQueue(state.dnaResult.fullRanked, 'opposite', state.treasureSeed, state.realProvId);
            state.treasureIdx = 0;
            renderTreasureCard();
          }
        }
      }

      function buildProvincePicker() {
        elProvGrid.innerHTML = '';
        PROVINCES.forEach(p => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'prov-pick-btn';
          btn.textContent = p.name;
          btn.addEventListener('click', () => {
            sfxClick();
            recordFeedback(p.id, false);
            showToast(`已登记真实籍贯【${p.name}】`);
          });
          elProvGrid.appendChild(btn);
        });
      }

      // ============================================================
      // 6. 极速预渲染缓存 & 直接发送小红书笔记（含兜底预览弹窗）
      // ============================================================
      function trimNoteTitle(raw) {
        return Array.from(String(raw || '测测你的精神籍贯').replace(/\s+/g, ' ').trim()).slice(0, 20).join('');
      }

      function pickShortTitle(candidates, fallback) {
        for (let i = 0; i < candidates.length; i += 1) {
          const text = String(candidates[i] || '').replace(/\s+/g, ' ').trim();
          if (text && text.length <= 20) return text;
        }
        return trimNoteTitle(fallback);
      }

      function cancelPendingSharePrewarm() {
        if (sharePrewarmTimer) {
          clearTimeout(sharePrewarmTimer);
          sharePrewarmTimer = null;
        }
        if (sharePrewarmIdleId !== null && typeof window.cancelIdleCallback === 'function') {
          try { window.cancelIdleCallback(sharePrewarmIdleId); } catch (_) {}
          sharePrewarmIdleId = null;
        }
      }

      function clearSharePrepCache() {
        cancelPendingSharePrewarm();
        sharePrepCache.clear();
        state.lastShareMediaUrl = null;
        state.lastShareCacheKey = '';
      }

      function setShareCacheEntry(key, entry) {
        if (sharePrepCache.has(key)) sharePrepCache.delete(key);
        sharePrepCache.set(key, entry);
        while (sharePrepCache.size > MAX_SHARE_CACHE) {
          const oldestKey = sharePrepCache.keys().next().value;
          sharePrepCache.delete(oldestKey);
        }
      }

      function revokeShareObjectUrl() {
        if (activeShareObjectUrl) {
          try { URL.revokeObjectURL(activeShareObjectUrl); } catch (_) {}
          activeShareObjectUrl = null;
        }
      }

      function getDnaShareCacheKey() {
        if (!state.dnaResult || !state.dnaResult.items || !state.dnaResult.items.length) return '';
        const top1 = state.dnaResult.items[0];
        return `dna:${gameSessionId}:${state.isMysteryEnding ? 1 : 0}:${top1.id}:${top1.pct}`;
      }

      function getTicketShareCacheKey(tc, targetType, rankNum) {
        if (!tc) return '';
        return `ticket:${state.treasureMode}:${tc.cityKey || tc.id}:${targetType}:${rankNum}`;
      }

      function encodeCanvasFast(canvas, preferPng) {
        try {
          if (!preferPng) {
            const jpegUrl = canvas.toDataURL('image/jpeg', 0.86);
            if (jpegUrl && jpegUrl.indexOf('data:image/jpeg') === 0) return jpegUrl;
          }
          return canvas.toDataURL('image/png');
        } catch (e) {
          showToast('当前本地打开受浏览器安全限制，请通过服务预览或直接截屏保存');
          return null;
        }
      }

      async function writeTempFileFast(dataUrl) {
        if (!dataUrl) return null;
        const miniTool = window.xhs && window.xhs.miniTool;
        if (!miniTool || typeof miniTool.writeTempFile !== 'function') return null;
        try {
          const res = await miniTool.writeTempFile({ data: dataUrl });
          if (res && res.filePath) return res.filePath;
        } catch (_) {}
        return null;
      }

      function prepareShareAsset(cacheKey, renderAndEncodeAsync, forceFresh) {
        if (!forceFresh && cacheKey && sharePrepCache.has(cacheKey)) {
          const hit = sharePrepCache.get(cacheKey);
          if (hit && hit.mediaPromise) return hit.mediaPromise;
        }

        const entry = {
          key: cacheKey,
          dataUrl: null,
          filePath: null,
          mediaUrl: null,
          mediaPromise: null
        };

        const runPromise = (async () => {
          const canvas = document.getElementById('share-canvas');
          const dataUrl = await renderAndEncodeAsync(canvas, false);
          if (!dataUrl) {
            if (cacheKey && sharePrepCache.get(cacheKey) === entry) sharePrepCache.delete(cacheKey);
            return null;
          }
          entry.dataUrl = dataUrl;

          let filePath = await writeTempFileFast(dataUrl);
          if (!filePath && window.xhs && window.xhs.miniTool && typeof window.xhs.miniTool.writeTempFile === 'function') {
            // 极少数旧版端若仅接受 PNG，则自动回退 PNG 写一次临时文件
            const pngUrl = await renderAndEncodeAsync(canvas, true);
            if (pngUrl) {
              filePath = await writeTempFileFast(pngUrl);
              if (filePath) entry.dataUrl = pngUrl;
            }
          }
          entry.filePath = filePath;
          entry.mediaUrl = filePath || entry.dataUrl;
          return entry;
        })().catch(() => {
          if (cacheKey && sharePrepCache.get(cacheKey) === entry) sharePrepCache.delete(cacheKey);
          return null;
        });

        entry.mediaPromise = runPromise;
        if (cacheKey) setShareCacheEntry(cacheKey, entry);
        return runPromise;
      }

      function scheduleSharePrewarm(kind) {
        cancelPendingSharePrewarm();
        const runPrewarm = () => {
          sharePrewarmIdleId = null;
          if (!state.dnaResult) return;
          if (kind === 'dna') {
            const key = getDnaShareCacheKey();
            if (key && !sharePrepCache.has(key)) {
              prepareShareAsset(key, async (canvas, preferPng) => {
                drawDnaShareCardToCanvas(canvas);
                return encodeCanvasFast(canvas, preferPng);
              }, false);
            }
          } else if (kind === 'ticket') {
            const tc = getCurrentTreasureProv();
            if (!tc) return;
            const totalPool = (state.treasureQueue && state.treasureQueue.length) ? state.treasureQueue.length : TREASURE_CITIES.length;
            const rankNum = (state.treasureIdx % totalPool) + 1;
            const targetType = state.ticketType;
            const key = getTicketShareCacheKey(tc, targetType, rankNum);
            if (key && !sharePrepCache.has(key)) {
              prepareShareAsset(key, (canvas, preferPng) => drawTicketShareCardAsync(canvas, tc, targetType, rankNum, preferPng), false);
            }
          }
        };

        sharePrewarmTimer = setTimeout(() => {
          sharePrewarmTimer = null;
          if (typeof window.requestIdleCallback === 'function') {
            sharePrewarmIdleId = window.requestIdleCallback(runPrewarm, { timeout: 600 });
          } else {
            runPrewarm();
          }
        }, 180);
      }

      function updateShareModalCapabilities(saveBtnLabel) {
        if (elBtnShareSaveAlbum && saveBtnLabel) {
          elBtnShareSaveAlbum.textContent = saveBtnLabel;
        }
      }

      function openSharePreview(previewUrl, filename, title, isObjectUrl, canvas, noteMeta, mediaUrl, cacheKey, saveBtnLabel, renderFn) {
        revokeShareObjectUrl();
        if (isObjectUrl) activeShareObjectUrl = previewUrl;
        state.lastShareUrl = previewUrl;
        state.lastShareFilename = filename;
        state.lastShareCanvas = canvas || null;
        state.lastShareMediaUrl = mediaUrl || previewUrl;
        state.lastShareCacheKey = cacheKey || '';
        state.lastShareRenderFn = renderFn || null;
        state.lastShareNoteTitle = trimNoteTitle(noteMeta && noteMeta.title);
        state.lastShareNoteContent = String((noteMeta && noteMeta.content) || '').slice(0, 1000);
        elShareModalTitle.textContent = title;
        elSharePreviewImg.src = previewUrl;
        if (elShareNoteMetaBox && elShareNoteTitlePreview && elShareNoteContentPreview) {
          if (elShareNoteTitleText) {
            elShareNoteTitleText.textContent = state.lastShareNoteTitle;
          } else {
            elShareNoteTitlePreview.textContent = '标题：' + state.lastShareNoteTitle;
          }
          elShareNoteTitlePreview.classList.remove('is-selected');
          elShareNoteContentPreview.value = state.lastShareNoteContent;
          elShareNoteContentPreview.classList.remove('is-selected');
          elShareNoteMetaBox.classList.toggle('hidden', !state.lastShareNoteContent);
        }
        elShareModal.classList.remove('hidden');
        updateShareModalCapabilities(saveBtnLabel);
      }

      function drawRoundedRect(ctx, x, y, w, h, r) {
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.arcTo(x + w, y, x + w, y + h, r);
        ctx.arcTo(x + w, y + h, x, y + h, r);
        ctx.arcTo(x, y + h, x, y, r);
        ctx.arcTo(x, y, x + w, y, r);
        ctx.closePath();
      }

      function wrapCanvasText(ctx, text, x, y, maxW, lh) {
        const chars = text.split('');
        let line = '', curY = y;
        for (let i = 0; i < chars.length; i++) {
          const t = line + chars[i];
          if (ctx.measureText(t).width > maxW && i > 0) {
            ctx.fillText(line, x, curY);
            line = chars[i];
            curY += lh;
          } else line = t;
        }
        if (line) ctx.fillText(line, x, curY);
      }

      function truncateCanvasText(ctx, text, maxW) {
        const str = String(text || '');
        if (ctx.measureText(str).width <= maxW) return str;
        let out = str;
        while (out.length > 1 && ctx.measureText(out + '…').width > maxW) {
          out = out.slice(0, -1);
        }
        return out + '…';
      }

      // 绘制 3:4 精神籍贯成分图到指定 Canvas（纯绘制，无弹窗副作用，供预热与发笔记共用）
      function drawDnaShareCardToCanvas(canvas) {
        const ctx = canvas.getContext('2d');
        const W = 900, H = 1200;
        const { items, othersPct, othersTop3 } = state.dnaResult;
        const persona = state.personaResult;

        const bgGrad = ctx.createLinearGradient(0, 0, W, H);
        bgGrad.addColorStop(0, '#FFF1EB');
        bgGrad.addColorStop(0.5, '#FFE8EE');
        bgGrad.addColorStop(1, '#E8FAF4');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, W, H);

        ctx.save();
        ctx.shadowColor = 'rgba(255, 36, 66, 0.14)';
        ctx.shadowBlur = 18;
        ctx.shadowOffsetY = 12;
        drawRoundedRect(ctx, 50, 56, W - 100, H - 134, 40);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.restore();

        // 顶部条纹
        ctx.save();
        drawRoundedRect(ctx, 50, 56, W - 100, H - 134, 40);
        ctx.clip();
        const cols = ['#FF2442', '#FFFFFF', '#FFB84D', '#FFFFFF', '#16B89A', '#FFFFFF'];
        for (let i = -2; i < 38; i++) {
          ctx.fillStyle = cols[((i % cols.length) + cols.length) % cols.length];
          ctx.beginPath();
          ctx.moveTo(50 + i * 28, 56);
          ctx.lineTo(50 + i * 28 + 20, 56);
          ctx.lineTo(50 + i * 28 + 6, 76);
          ctx.lineTo(50 + i * 28 - 14, 76);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();

        drawRoundedRect(ctx, 92, 112, 336, 48, 24);
        ctx.fillStyle = '#FF2442';
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 23px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('🧬 精神籍贯 · 地理DNA成分表', 260, 144);

        ctx.textAlign = 'right';
        ctx.fillStyle = '#B45309';
        ctx.font = 'bold 23px sans-serif';
        ctx.fillText(persona.rarity, W - 92, 144);

        // 精神籍贯主框
        drawRoundedRect(ctx, 92, 190, W - 184, 300, 32);
        ctx.fillStyle = '#FFF9FA';
        ctx.fill();
        ctx.strokeStyle = '#FFD6DD';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.textAlign = 'center';
        ctx.fillStyle = '#667085';
        ctx.font = '600 24px sans-serif';
        ctx.fillText('经灵魂坐标雷达测算 · 你的精神籍贯成分为', W / 2, 240);

        if (state.isMysteryEnding) {
          ctx.fillStyle = '#FF2442';
          ctx.font = '900 50px sans-serif';
          ctx.fillText('100% 神秘地球公民', W / 2, 314);
        } else {
          const top3 = items.slice(0, 3);
          const segs = [];
          top3.forEach((it, idx) => {
            if (idx > 0) segs.push({ text: ' + ', color: '#98A2B3', scale: 0.78, weight: '800' });
            segs.push({
              text: `${it.pct}% ${it.name}`,
              color: idx === 0 ? '#FF2442' : '#1F2329',
              scale: idx === 0 ? 1.12 : 0.94,
              weight: '900'
            });
          });
          const maxFormulaW = W - 232;
          let baseSize = 42;
          let totalW = 0;
          while (baseSize >= 24) {
            totalW = 0;
            segs.forEach(seg => {
              ctx.font = `${seg.weight} ${Math.round(baseSize * seg.scale)}px sans-serif`;
              totalW += ctx.measureText(seg.text).width;
            });
            if (totalW <= maxFormulaW) break;
            baseSize -= 1;
          }
          ctx.save();
          ctx.textAlign = 'left';
          let fx = W / 2 - totalW / 2;
          segs.forEach(seg => {
            ctx.font = `${seg.weight} ${Math.round(baseSize * seg.scale)}px sans-serif`;
            ctx.fillStyle = seg.color;
            ctx.fillText(seg.text, fx, 314);
            fx += ctx.measureText(seg.text).width;
          });
          ctx.restore();
          ctx.textAlign = 'center';
        }

        ctx.font = 'bold 26px sans-serif';
        const tw = Math.min(W - 230, ctx.measureText(persona.title).width + 56);
        drawRoundedRect(ctx, (W - tw) / 2, 344, tw, 50, 25);
        ctx.fillStyle = '#1F2329';
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(persona.title, W / 2, 378);

        ctx.fillStyle = '#475467';
        ctx.font = '500 22px sans-serif';
        wrapCanvasText(ctx, persona.desc, W / 2, 430, W - 240, 32);

        // 堆叠条 + Top 3 与其余省份（共 4 条）明细
        ctx.textAlign = 'left';
        ctx.fillStyle = '#1F2329';
        ctx.font = 'bold 25px sans-serif';
        ctx.fillText('📊 34 省精神 DNA 成分占比', 92, 540);

        const barX = 92, barY = 562, barW = W - 184, barH = 28;
        ctx.save();
        drawRoundedRect(ctx, barX, barY, barW, barH, 14);
        ctx.clip();
        let curX = barX;
        items.slice(0, 3).forEach((it, idx) => {
          const sw = (it.pct / 100) * barW;
          ctx.fillStyle = BAR_COLORS[idx];
          ctx.fillRect(curX, barY, sw + 1, barH);
          curX += sw;
        });
        if (othersPct > 0) {
          ctx.fillStyle = '#94A3B8';
          ctx.fillRect(curX, barY, barW - (curX - barX), barH);
        }
        ctx.restore();

        const shareRows = items.slice(0, 3).map((it, idx) => ({
          name: it.name,
          trait: it.trait,
          pct: it.pct,
          dotColor: BAR_COLORS[idx],
          pctColor: BAR_COLORS[idx]
        }));
        if (othersPct > 0) {
          const othersNames = (othersTop3 && othersTop3.length) ? othersTop3.map(p => p.name).join('、') : '';
          shareRows.push({
            name: '其余省份',
            trait: othersNames ? `含 ${othersNames} 等` : '其他 31 省综合占比',
            pct: othersPct,
            dotColor: '#94A3B8',
            pctColor: '#64748B'
          });
        }

        shareRows.forEach((it, idx) => {
          const ry = 612 + idx * 68;
          drawRoundedRect(ctx, 92, ry, W - 184, 56, 18);
          ctx.fillStyle = '#FFFFFF';
          ctx.fill();
          ctx.strokeStyle = '#EAECF0';
          ctx.lineWidth = 1.5;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(124, ry + 28, 8, 0, Math.PI * 2);
          ctx.fillStyle = it.dotColor;
          ctx.fill();

          ctx.textAlign = 'left';
          ctx.fillStyle = '#1F2329';
          ctx.font = 'bold 24px sans-serif';
          ctx.fillText(it.name, 148, ry + 36);
          const nameW = ctx.measureText(it.name).width;
          const traitX = Math.max(248, 148 + nameW + 18);
          const maxTraitW = Math.max(120, (W - 210) - traitX);

          ctx.fillStyle = '#667085';
          ctx.font = '500 20px sans-serif';
          ctx.fillText(truncateCanvasText(ctx, it.trait, maxTraitW), traitX, ry + 35);

          ctx.textAlign = 'right';
          ctx.fillStyle = it.pctColor;
          ctx.font = '900 26px sans-serif';
          ctx.fillText(it.pct + '%', W - 118, ry + 37);
        });

        // 线索标签
        ctx.textAlign = 'left';
        ctx.fillStyle = '#1F2329';
        ctx.font = 'bold 24px sans-serif';
        ctx.fillText('🏷️ 实锤精神籍贯的线索词', 92, 928);

        let tagX = 92, tagY = 954;
        ctx.font = 'bold 21px sans-serif';
        const tagPal = [
          { bg: '#FFE8EC', fg: '#D91A36' }, { bg: '#E6F9F3', fg: '#0E8A72' },
          { bg: '#FFF2DF', fg: '#C26700' }, { bg: '#E9F4FF', fg: '#1565C0' }
        ];
        const cardClues = (state.decisiveClues && state.decisiveClues.length) ? state.decisiveClues.slice(0, 6) : state.history.slice(0, 6);
        cardClues.forEach((h, idx) => {
          const lb = '#' + h.tag;
          const lw = ctx.measureText(lb).width + 32;
          if (tagX + lw > W - 92) { tagX = 92; tagY += 50; }
          const pal = tagPal[idx % tagPal.length];
          drawRoundedRect(ctx, tagX, tagY, lw, 40, 20);
          ctx.fillStyle = pal.bg;
          ctx.fill();
          ctx.fillStyle = pal.fg;
          ctx.fillText(lb, tagX + 16, tagY + 27);
          tagX += lw + 12;
        });

        ctx.textAlign = 'center';
        ctx.fillStyle = '#667085';
        ctx.font = 'bold 22px sans-serif';
        ctx.fillText('小红书搜：测测你的精神籍贯 · 晒出你的混血比例 👇', W / 2, H - 36);
      }

      // 等比居中裁切绘制风景图（A 版关闭平滑插值保持 16-bit 锐利像素边缘）
      function drawCoverImage(ctx, imgSource, x, y, w, h, pixelated) {
        const sw = imgSource.naturalWidth || imgSource.width || w;
        const sh = imgSource.naturalHeight || imgSource.height || h;
        const srcRatio = sw / sh;
        const dstRatio = w / h;
        let sx = 0, sy = 0, cw = sw, ch = sh;
        if (srcRatio > dstRatio) {
          cw = sh * dstRatio;
          sx = (sw - cw) / 2;
        } else {
          ch = sw / dstRatio;
          sy = (sh - ch) / 2;
        }
        ctx.imageSmoothingEnabled = !pixelated;
        ctx.drawImage(imgSource, sx, sy, cw, ch, x, y, w, h);
      }

      function findLoadedDomSceneryImg(imgSrc) {
        if (!imgSrc) return null;
        const domIds = ['pc-pixel-img', 'bp-scenery-img', 'tr-scenery-img'];
        for (let i = 0; i < domIds.length; i++) {
          const el = document.getElementById(domIds[i]);
          if (el && el.getAttribute('src') === imgSrc && el.complete && el.naturalWidth > 0) {
            return el;
          }
        }
        const teaserMedia = (elTeaserArtBanner && elTeaserArtBanner._refs) ? elTeaserArtBanner._refs.media : null;
        if (teaserMedia && teaserMedia.tagName === 'IMG' && teaserMedia.getAttribute('src') === imgSrc && teaserMedia.complete && teaserMedia.naturalWidth > 0) {
          return teaserMedia;
        }
        const cached = sceneryImgCache.get(imgSrc);
        if (cached && cached.complete && cached.naturalWidth > 0) return cached;
        return null;
      }

      // 统一获取当前城市风景图源（优先复用已解码 DOM / 内存缓存，0ms 同步命中）
      function resolveCitySceneryForExport(tc) {
        return new Promise((resolve) => {
          if (isPixelBuild()) {
            const renderPx = () => {
              const pxKey = tc.artKey || tc.cityKey;
              if (!pixelExportCanvas) {
                pixelExportCanvas = document.createElement('canvas');
                pixelExportCanvas.width = 192;
                pixelExportCanvas.height = 108;
              }
              if (pixelRenderFrame(pixelExportCanvas, pxKey, performance.now() * 0.001)) {
                resolve({ imgSource: pixelExportCanvas, isPixel: true });
                return;
              }
              const fallback = pixelDecode(pxKey);
              resolve(fallback ? { imgSource: fallback, isPixel: true } : null);
            };
            if (isPixelEngine()) {
              renderPx();
            } else {
              ensurePixelEngineLoaded().then(ok => {
                if (ok) renderPx();
                else resolve(null);
              });
            }
            return;
          }

          const loaded = findLoadedDomSceneryImg(tc.img);
          if (loaded) {
            resolve({ imgSource: loaded, isPixel: false });
            return;
          }
          const img = new Image();
          img.onload = () => {
            sceneryImgCache.set(tc.img, img);
            if (sceneryImgCache.size > 16) {
              const firstKey = sceneryImgCache.keys().next().value;
              sceneryImgCache.delete(firstKey);
            }
            resolve({ imgSource: img, isPixel: false });
          };
          img.onerror = () => resolve(null);
          img.src = tc.img;
        });
      }

      // 绘制 3:4 导出图底部的精简单条《测测你的精神籍贯》小程序宣传栏（方案 3A）
      function drawMiniAppPromoCard(ctx, W, y, accentColor, pillBg) {
        const cardH = 98;
        ctx.save();
        ctx.shadowColor = 'rgba(15, 23, 42, 0.08)';
        ctx.shadowBlur = 20;
        ctx.shadowOffsetY = 6;
        drawRoundedRect(ctx, 56, y, W - 112, cardH, 22);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
        ctx.fill();
        ctx.restore();

        ctx.strokeStyle = 'rgba(15, 23, 42, 0.07)';
        ctx.lineWidth = 1.5;
        drawRoundedRect(ctx, 56, y, W - 112, cardH, 22);
        ctx.stroke();

        // 左侧：统一品牌标题 + 一行短副标
        ctx.textAlign = 'left';
        ctx.font = '900 26px sans-serif';
        ctx.fillStyle = accentColor;
        ctx.fillText('#', 86, y + 44);
        const hashW = ctx.measureText('#').width;
        ctx.fillStyle = '#1F2329';
        ctx.fillText('测测你的精神籍贯', 86 + hashW + 3, y + 44);

        ctx.fillStyle = '#667085';
        ctx.font = '600 16.5px sans-serif';
        ctx.fillText('小红书搜：测测你的精神籍贯 · 解锁天选之城', 86, y + 75);

        // 右侧：清爽行动胶囊
        const pillW = 168, pillH = 48;
        const pillX = W - 84 - pillW, pillY = y + Math.round((cardH - pillH) / 2);
        drawRoundedRect(ctx, pillX, pillY, pillW, pillH, 24);
        ctx.fillStyle = pillBg;
        ctx.fill();
        ctx.textAlign = 'center';
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '800 18px sans-serif';
        ctx.fillText('小红书搜同款 ›', pillX + pillW / 2, pillY + 31);
      }

      // 绘制风景卡片左下角地标胶囊标签
      function drawSceneryLandmarkTag(ctx, text, frameX, frameY, frameW, frameH) {
        ctx.save();
        ctx.font = '700 20px sans-serif';
        const label = truncateCanvasText(ctx, text, frameW - 60);
        const tw = ctx.measureText(label).width;
        const padX = 18;
        const bh = 38;
        const bx = frameX + 16;
        const by = frameY + frameH - bh - 16;
        drawRoundedRect(ctx, bx, by, tw + padX * 2, bh, 19);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.66)';
        ctx.fill();
        ctx.textAlign = 'left';
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(label, bx + padX, by + 26);
        ctx.restore();
      }

      // 绘制火车票右下角防伪二维码矢量矩阵
      function drawTrainQrCanvas(ctx, qx, qy, size) {
        ctx.save();
        drawRoundedRect(ctx, qx, qy, size, size, 8);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.16)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        const cells = 21;
        const pad = 7;
        const unit = (size - pad * 2) / cells;
        const drawFinder = (cx, cy) => {
          ctx.fillStyle = '#0F172A';
          ctx.fillRect(qx + pad + cx * unit, qy + pad + cy * unit, 7 * unit, 7 * unit);
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(qx + pad + (cx + 1) * unit, qy + pad + (cy + 1) * unit, 5 * unit, 5 * unit);
          ctx.fillStyle = '#0F172A';
          ctx.fillRect(qx + pad + (cx + 2) * unit, qy + pad + (cy + 2) * unit, 3 * unit, 3 * unit);
        };
        drawFinder(0, 0);
        drawFinder(14, 0);
        drawFinder(0, 14);
        ctx.fillStyle = '#0F172A';
        for (let r = 0; r < cells; r++) {
          for (let c = 0; c < cells; c++) {
            const inFinder = (r < 8 && c < 8) || (r < 8 && c > 12) || (r > 12 && c < 8);
            if (!inFinder && ((r * 7 + c * 11 + r * c) % 3 === 0)) {
              ctx.fillRect(qx + pad + c * unit, qy + pad + r * unit, unit, unit);
            }
          }
        }
        ctx.restore();
      }

      // 绘制 3:4 纯净明信片 / 拟真登机牌 / 仿真火车票到 Canvas 并原子编码（供预热缓存与直接发笔记共用）
      async function drawTicketShareCardAsync(canvas, tc, targetType, rankNum, preferPng) {
        const resolved = await resolveCitySceneryForExport(tc);
        if (!resolved || !resolved.imgSource) return null;
        const imgSource = resolved.imgSource;
        const isPixel = resolved.isPixel;
        const ctx = canvas.getContext('2d');
        const W = 900, H = 1200;
        const meta = { code: tc.code || 'CHN', py: tc.py || 'CHINA', gate: (CITY_META[tc.id] && CITY_META[tc.id].gate) || 'B08' };
        ctx.clearRect(0, 0, W, H);

        if (targetType === 'postcard') {
          // ===== 1. 3:4 纯净旅行明信片 =====
          const bgGrad = ctx.createLinearGradient(0, 0, W, H);
          bgGrad.addColorStop(0, '#FFF1EB');
          bgGrad.addColorStop(0.5, '#FFE8EE');
          bgGrad.addColorStop(1, '#E8FAF4');
          ctx.fillStyle = bgGrad;
          ctx.fillRect(0, 0, W, H);

          // 明信片卡片主体
          const cardX = 56, cardY = 64, cardW = W - 112, cardH = 928;
          ctx.save();
          ctx.shadowColor = 'rgba(180, 83, 9, 0.16)';
          ctx.shadowBlur = 18;
          ctx.shadowOffsetY = 12;
          drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 32);
          ctx.fillStyle = '#FFFDF8';
          ctx.fill();
          ctx.restore();

          ctx.strokeStyle = '#F2E2C9';
          ctx.lineWidth = 2.5;
          drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 32);
          ctx.stroke();

          // 顶部红蓝航空斜纹边
          ctx.save();
          drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 32);
          ctx.clip();
          const stripeCols = ['#DC2626', '#FFFDF8', '#2563EB', '#FFFDF8'];
          for (let i = -2; i < 40; i++) {
            ctx.fillStyle = stripeCols[((i % stripeCols.length) + stripeCols.length) % stripeCols.length];
            ctx.beginPath();
            ctx.moveTo(cardX + i * 26, cardY);
            ctx.lineTo(cardX + i * 26 + 18, cardY);
            ctx.lineTo(cardX + i * 26 + 4, cardY + 14);
            ctx.lineTo(cardX + i * 26 - 14, cardY + 14);
            ctx.closePath();
            ctx.fill();
          }
          ctx.restore();

          // 16:9 风景主图框
          const fx = 86, fy = 108, fw = W - 172, fh = 424;
          ctx.save();
          ctx.shadowColor = 'rgba(15, 23, 42, 0.14)';
          ctx.shadowBlur = 12;
          ctx.shadowOffsetY = 6;
          drawRoundedRect(ctx, fx, fy, fw, fh, 22);
          ctx.fillStyle = '#1E293B';
          ctx.fill();
          ctx.restore();

            ctx.save();
            drawRoundedRect(ctx, fx, fy, fw, fh, 22);
            ctx.clip();
            drawCoverImage(ctx, imgSource, fx, fy, fw, fh, isPixel);
            ctx.restore();

            ctx.strokeStyle = '#FFFFFF';
            ctx.lineWidth = 4;
            drawRoundedRect(ctx, fx, fy, fw, fh, 22);
            ctx.stroke();

            // 右上角红色圆形邮戳
            ctx.save();
            ctx.translate(fx + fw - 66, fy + 66);
            ctx.rotate(12 * Math.PI / 180);
            ctx.beginPath();
            ctx.arc(0, 0, 44, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(220, 38, 38, 0.64)';
            ctx.fill();
            ctx.setLineDash([6, 4]);
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)';
            ctx.lineWidth = 2.5;
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.textAlign = 'center';
            ctx.fillStyle = '#FFFFFF';
            ctx.font = '900 14px sans-serif';
            ctx.fillText('CHINA', 0, -14);
            ctx.fillText('TRAVEL', 0, 5);
            ctx.fillText('POST', 0, 24);
            ctx.restore();

            // 下半文字 + 右侧齿孔邮票框（纯正明信片样式，无特产/路线）
            ctx.textAlign = 'left';
            ctx.fillStyle = '#1F2329';
            ctx.font = '900 46px sans-serif';
            ctx.fillText(tc.city, 92, 586);
            const cityW = ctx.measureText(tc.city).width;
            ctx.fillStyle = '#FF2442';
            ctx.font = '800 26px sans-serif';
            ctx.fillText(' · ' + tc.name, 92 + cityW + 4, 584);

            ctx.fillStyle = '#B45309';
            ctx.font = '700 24px sans-serif';
            ctx.fillText(truncateCanvasText(ctx, `📍 ${tc.landmark}`, 540), 92, 632);

            ctx.setLineDash([8, 6]);
            ctx.strokeStyle = '#E7D7BE';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(92, 662);
            ctx.lineTo(646, 662);
            ctx.stroke();
            ctx.setLineDash([]);

            ctx.fillStyle = '#57534E';
            ctx.font = '500 23px sans-serif';
            wrapCanvasText(ctx, tc.cityReason, 92, 706, 550, 36);

            // 最佳时节轻标签
            const seasonLabel = `🌤️ 推荐出行：${tc.season}`;
            ctx.font = '700 19px sans-serif';
            const slw = Math.min(540, ctx.measureText(seasonLabel).width + 32);
            drawRoundedRect(ctx, 92, 872, slw, 40, 20);
            ctx.fillStyle = '#FFF7ED';
            ctx.fill();
            ctx.strokeStyle = '#FED7AA';
            ctx.lineWidth = 1.5;
            ctx.stroke();
            ctx.fillStyle = '#B45309';
            ctx.fillText(truncateCanvasText(ctx, seasonLabel, slw - 24), 108, 899);

            // 右侧齿孔邮票框
            const stX = 682, stY = 550, stW = 126, stH = 154;
            const stGrad = ctx.createLinearGradient(stX, stY, stX + stW, stY + stH);
            stGrad.addColorStop(0, '#FFF1F3');
            stGrad.addColorStop(1, '#FFE4E8');
            drawRoundedRect(ctx, stX, stY, stW, stH, 12);
            ctx.fillStyle = stGrad;
            ctx.fill();
            ctx.setLineDash([4, 5]);
            ctx.strokeStyle = '#FDA4AF';
            ctx.lineWidth = 3;
            ctx.stroke();
            ctx.setLineDash([]);

            ctx.textAlign = 'center';
            ctx.font = '36px sans-serif';
            ctx.fillText('📮', stX + stW / 2, stY + 58);
            ctx.fillStyle = '#E11D48';
            ctx.font = '900 18px sans-serif';
            ctx.fillText('16-BIT', stX + stW / 2, stY + 98);
            ctx.fillStyle = '#881337';
            ctx.font = '800 20px monospace';
            ctx.fillText(meta.code, stX + stW / 2, stY + 130);

            // 底部精简宣传栏（无冗余重复底字）
            drawMiniAppPromoCard(ctx, W, 1034, '#FF2442', '#FF2442');
            return encodeCanvasFast(canvas, preferPng);
          }

          const isBp = targetType === 'boarding';

          // 背景
          const bgGrad = ctx.createLinearGradient(0, 0, W, H);
          if (isBp) {
            bgGrad.addColorStop(0, '#EBF3FF');
            bgGrad.addColorStop(1, '#E0F2FE');
          } else {
            bgGrad.addColorStop(0, '#E6F4EE');
            bgGrad.addColorStop(1, '#F6EFE0');
          }
          ctx.fillStyle = bgGrad;
          ctx.fillRect(0, 0, W, H);

          const cardX = 56, cardY = 56, cardW = W - 112, cardH = 942;

          if (isBp) {
            // ===== 2. 3:4 拟真民航登机牌 + 城市风景纪念副联 =====
            ctx.save();
            ctx.shadowColor = 'rgba(30, 58, 138, 0.2)';
            ctx.shadowBlur = 18;
            ctx.shadowOffsetY = 10;
            drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 30);
            ctx.fillStyle = '#FFFFFF';
            ctx.fill();
            ctx.restore();

            ctx.strokeStyle = '#DBEAFE';
            ctx.lineWidth = 2;
            drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 30);
            ctx.stroke();

            // 深蓝航空头
            ctx.save();
            drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 30);
            ctx.clip();
            const hGrad = ctx.createLinearGradient(cardX, cardY, cardX + cardW, cardY + 94);
            hGrad.addColorStop(0, '#1E3A8A');
            hGrad.addColorStop(1, '#2563EB');
            ctx.fillStyle = hGrad;
            ctx.fillRect(cardX, cardY, cardW, 94);
            ctx.restore();

            ctx.textAlign = 'left';
            ctx.fillStyle = '#FFFFFF';
            ctx.font = '900 26px sans-serif';
            ctx.fillText('BOARDING PASS · 精神籍贯航空', 92, 92);
            ctx.fillStyle = 'rgba(255,255,255,0.82)';
            ctx.font = '700 16px sans-serif';
            ctx.fillText('SPIRITUAL HOMETOWN AIRLINES', 92, 122);

            drawRoundedRect(ctx, W - 260, 74, 168, 44, 10);
            ctx.fillStyle = 'rgba(255,255,255,0.18)';
            ctx.fill();
            ctx.strokeStyle = 'rgba(255,255,255,0.36)';
            ctx.lineWidth = 1.5;
            ctx.stroke();
            ctx.textAlign = 'center';
            ctx.fillStyle = '#FFFFFF';
            ctx.font = '800 19px sans-serif';
            ctx.fillText('FIRST · 头等舱', W - 176, 103);

            // 航线区
            ctx.textAlign = 'left';
            ctx.fillStyle = '#0F172A';
            ctx.font = '900 54px sans-serif';
            ctx.fillText('NOW', 92, 224);
            ctx.fillStyle = '#475569';
            ctx.font = '700 22px sans-serif';
            ctx.fillText('此刻出发地', 92, 258);

            ctx.textAlign = 'right';
            ctx.fillStyle = '#1E3A8A';
            ctx.font = '900 54px sans-serif';
            ctx.fillText(meta.code, W - 92, 224);
            ctx.font = '800 22px sans-serif';
            ctx.fillText(`${tc.city} · ${tc.name}`, W - 92, 258);

            ctx.textAlign = 'center';
            ctx.fillStyle = '#2563EB';
            ctx.font = 'bold 32px sans-serif';
            ctx.fillText('━━━━ ✈ ━━━━', W / 2, 218);
            ctx.fillStyle = '#64748B';
            ctx.font = '800 19px sans-serif';
            ctx.fillText(`FLIGHT XH${3400 + rankNum}`, W / 2, 254);

            // 4格信息框（GATE / SEAT / DATE / SEASON，时节列加宽不截断）
            const gridY = 282;
            const gridH = 92;
            drawRoundedRect(ctx, 86, gridY, W - 172, gridH, 16);
            ctx.fillStyle = '#F8FAFC';
            ctx.fill();
            ctx.strokeStyle = '#E2E8F0';
            ctx.lineWidth = 1.5;
            ctx.stroke();

            const cols = [
              { label: 'GATE 登机口', val: meta.gate, ratio: 0.18 },
              { label: 'SEAT 座位', val: '01A 靠窗', ratio: 0.22 },
              { label: 'DATE 日期', val: '随时出发', ratio: 0.22 },
              { label: 'SEASON 时节', val: tc.season, ratio: 0.38 }
            ];
            const totalGridW = W - 172;
            let colStartX = 104;
            cols.forEach((col) => {
              const colW = totalGridW * col.ratio;
              ctx.textAlign = 'left';
              ctx.fillStyle = '#94A3B8';
              ctx.font = '700 15px sans-serif';
              ctx.fillText(col.label, colStartX, gridY + 30);
              ctx.fillStyle = '#0F172A';
              let valSize = 20;
              ctx.font = `900 ${valSize}px sans-serif`;
              while (valSize > 15 && ctx.measureText(col.val).width > colW - 18) {
                valSize -= 1;
                ctx.font = `900 ${valSize}px sans-serif`;
              }
              ctx.fillText(truncateCanvasText(ctx, col.val, colW - 16), colStartX, gridY + 64);
              colStartX += colW;
            });

            // 虚线撕票线 + 左右圆缺口
            ctx.setLineDash([10, 8]);
            ctx.strokeStyle = '#CBD5E1';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.moveTo(cardX + 18, 404);
            ctx.lineTo(cardX + cardW - 18, 404);
            ctx.stroke();
            ctx.setLineDash([]);

            ctx.fillStyle = '#E6F2FE';
            ctx.beginPath(); ctx.arc(cardX, 404, 16, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(cardX + cardW, 404, 16, 0, Math.PI * 2); ctx.fill();

            // 条形码 + 电子票号
            for (let x = 92; x < 508; x += 11) {
              ctx.fillStyle = '#0F172A';
              ctx.fillRect(x, 434, (x % 22 === 0) ? 6 : 3, 62);
            }
            ctx.textAlign = 'right';
            ctx.fillStyle = '#94A3B8';
            ctx.font = '700 16px sans-serif';
            ctx.fillText('ETKT ELECTRONIC TICKET', W - 92, 456);
            ctx.fillStyle = '#334155';
            ctx.font = '800 21px monospace';
            ctx.fillText(`999-2026${String(rankNum).padStart(2, '0')}88${tc.id}`, W - 92, 488);

            // 下半联：16:9 城市景色纪念视窗
            const fx = 86, fy = 528, fw = W - 172, fh = 438;
            ctx.save();
            drawRoundedRect(ctx, fx, fy, fw, fh, 20);
            ctx.clip();
            drawCoverImage(ctx, imgSource, fx, fy, fw, fh, isPixel);
            ctx.restore();
            ctx.strokeStyle = '#E2E8F0';
            ctx.lineWidth = 2.5;
            drawRoundedRect(ctx, fx, fy, fw, fh, 20);
            ctx.stroke();
            drawSceneryLandmarkTag(ctx, `📍 ${tc.city} · ${tc.landmark}`, fx, fy, fw, fh);

            // 底部精简宣传栏
            drawMiniAppPromoCard(ctx, W, 1036, '#1E3A8A', '#1E3A8A');
          } else {
            // ===== 3. 3:4 复古蓝磁纪念火车票 + 城市风景纪念副联 =====
            ctx.save();
            ctx.shadowColor = 'rgba(14, 116, 144, 0.22)';
            ctx.shadowBlur = 18;
            ctx.shadowOffsetY = 10;
            drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 28);
            const trBg = ctx.createLinearGradient(cardX, cardY, cardX, cardY + cardH);
            trBg.addColorStop(0, '#DDF2FC');
            trBg.addColorStop(0.68, '#CFEBF9');
            trBg.addColorStop(1, '#C3E3F5');
            ctx.fillStyle = trBg;
            ctx.fill();
            ctx.restore();

            // 蓝磁细网格底纹 + 顶部绿黄铁路饰条
            ctx.save();
            drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 28);
            ctx.clip();
            ctx.strokeStyle = 'rgba(14, 116, 144, 0.05)';
            ctx.lineWidth = 1;
            for (let gx = cardX; gx < cardX + cardW; gx += 22) {
              ctx.beginPath(); ctx.moveTo(gx, cardY); ctx.lineTo(gx, cardY + cardH); ctx.stroke();
            }
            for (let gy = cardY; gy < cardY + cardH; gy += 22) {
              ctx.beginPath(); ctx.moveTo(cardX, gy); ctx.lineTo(cardX + cardW, gy); ctx.stroke();
            }
            ctx.fillStyle = '#1B6B4A';
            ctx.fillRect(cardX, cardY, cardW * 0.7, 12);
            ctx.fillStyle = '#EAB308';
            ctx.fillRect(cardX + cardW * 0.7, cardY, cardW * 0.3, 12);
            ctx.restore();

            ctx.strokeStyle = '#93C5FD';
            ctx.lineWidth = 3.5;
            drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 28);
            ctx.stroke();

            // 红色编号 + 检票口
            ctx.textAlign = 'left';
            ctx.fillStyle = '#DC2626';
            ctx.font = '800 25px monospace';
            ctx.fillText(`K2026${tc.id}088520`, 92, 108);
            ctx.textAlign = 'right';
            ctx.fillStyle = '#0F172A';
            ctx.font = '800 22px sans-serif';
            ctx.fillText('检票口：A8', W - 92, 108);

            // 站名与车次箭头
            ctx.textAlign = 'left';
            ctx.fillStyle = '#0F172A';
            ctx.font = '900 46px sans-serif';
            ctx.fillText('此刻站', 92, 192);
            ctx.fillStyle = '#475569';
            ctx.font = '700 20px sans-serif';
            ctx.fillText('NOW', 92, 224);

            const trDestText = formatTrainStation(tc.city, tc.trainStation);
            let trDestFontPx = 46;
            const trDestMaxW = 256;
            ctx.textAlign = 'right';
            ctx.fillStyle = '#0F172A';
            ctx.font = `900 ${trDestFontPx}px sans-serif`;
            while (trDestFontPx > 22 && ctx.measureText(trDestText).width > trDestMaxW) {
              trDestFontPx -= 2;
              ctx.font = `900 ${trDestFontPx}px sans-serif`;
            }
            ctx.fillText(trDestText, W - 92, 192, trDestMaxW);
            ctx.fillStyle = '#475569';
            ctx.font = '700 20px sans-serif';
            ctx.fillText(meta.py, W - 92, 224, trDestMaxW);

            ctx.textAlign = 'center';
            ctx.fillStyle = '#0F172A';
            ctx.font = '900 26px sans-serif';
            ctx.fillText(`K52${rankNum}次`, W / 2, 166);
            ctx.fillText('━━━━━━▶', W / 2, 196);
            ctx.fillStyle = '#475569';
            ctx.font = '700 19px sans-serif';
            ctx.fillText('精神专列 · 直达', W / 2, 226);

            // 开行与席别行
            ctx.textAlign = 'left';
            ctx.fillStyle = '#1E293B';
            ctx.font = '700 22px sans-serif';
            ctx.fillText('2026年 随时开行', 92, 278);
            ctx.textAlign = 'right';
            ctx.fillText('08车 06号下铺', W - 92, 278);

            ctx.textAlign = 'left';
            ctx.fillStyle = '#0F172A';
            ctx.font = '900 32px sans-serif';
            ctx.fillText('￥0.00', 92, 328);
            const priceW = ctx.measureText('￥0.00').width;
            ctx.fillStyle = '#475569';
            ctx.font = '700 20px sans-serif';
            ctx.fillText('（灵魂免票）', 92 + priceW + 4, 326);
            ctx.textAlign = 'right';
            ctx.fillStyle = '#1B6B4A';
            ctx.font = '800 23px sans-serif';
            ctx.fillText('新空调软卧', W - 92, 326);

            // 虚线分隔
            ctx.setLineDash([8, 6]);
            ctx.strokeStyle = 'rgba(15, 23, 42, 0.22)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(92, 352);
            ctx.lineTo(W - 92, 352);
            ctx.stroke();
            ctx.setLineDash([]);

            // 乘车须知 + 右下角防伪二维码
            ctx.textAlign = 'left';
            ctx.fillStyle = '#334155';
            ctx.font = '600 19.5px sans-serif';
            ctx.fillText('限乘当日当次车 · 仅供精神出发凭证', 92, 392);
            ctx.fillText(truncateCanvasText(ctx, `推荐出行：${tc.season}`, 580), 92, 426);
            ctx.fillText('本票根仅供趣味娱乐纪念 · 祝你旅途愉快', 92, 460);

            drawTrainQrCanvas(ctx, W - 184, 376, 92);

            // 副联虚线分隔
            ctx.setLineDash([10, 8]);
            ctx.strokeStyle = 'rgba(15, 23, 42, 0.22)';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.moveTo(cardX + 18, 498);
            ctx.lineTo(cardX + cardW - 18, 498);
            ctx.stroke();
            ctx.setLineDash([]);

            // 下半联：16:9 城市景色纪念视窗
            const fx = 86, fy = 528, fw = W - 172, fh = 438;
            ctx.save();
            drawRoundedRect(ctx, fx, fy, fw, fh, 18);
            ctx.clip();
            drawCoverImage(ctx, imgSource, fx, fy, fw, fh, isPixel);
            ctx.restore();
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
            ctx.lineWidth = 4;
            drawRoundedRect(ctx, fx, fy, fw, fh, 18);
            ctx.stroke();
            drawSceneryLandmarkTag(ctx, `📍 ${tc.city} · ${tc.landmark}`, fx, fy, fw, fh);

            // 底部精简宣传栏
            drawMiniAppPromoCard(ctx, W, 1036, '#1B6B4A', '#1B6B4A');
          }

        return encodeCanvasFast(canvas, preferPng);
      }

      // 构建小红书发笔记所需的标题与正文
      function buildDnaShareText() {
        const { items } = state.dnaResult;
        const persona = state.personaResult;
        const mix = state.isMysteryEnding ? '100% 神秘地球公民（把雷达整破防了😂）' : items.slice(0, 3).map(i => `${i.pct}% ${i.name}`).join(' + ');
        const topTags = (!state.isMysteryEnding && items[0] && Array.isArray(items[0].xhsHashtags) && items[0].xhsHashtags.length)
          ? Array.from(new Set(['#测测你的精神籍贯'].concat(items[0].xhsHashtags, ['#全国34省混血']))).join(' ')
          : '#测测你的精神籍贯 #我的省份成分表 #全国34省混血 #趣味互动测试';
        return (
          `救命！测出我的精神籍贯竟然是：\n` +
          `🧬 ${mix}（${persona.rarity} ${persona.title}）\n` +
          `💬 ${persona.desc}\n` +
          `评论区晒出你的精神籍贯比例，看看谁和我成分最像👇\n\n` +
          topTags
        );
      }

      function buildDnaNotePayload() {
        const { items } = state.dnaResult;
        let title = '测测你的精神籍贯';
        if (state.isMysteryEnding) {
          title = '把雷达整破防了！100%神秘地球公民';
        } else if (items && items.length >= 2 && items[0].pct < 55) {
          title = pickShortTitle([
            `${items[0].pct}%${items[0].name}+${items[1].pct}%${items[1].name}，这混血谁懂`,
            `${items[0].pct}%${items[0].name}+${items[1].pct}%${items[1].name}，谁懂啊`,
            `${items[0].pct}%${items[0].name}+${items[1].pct}%${items[1].name}谁懂！`
          ], `救命！我竟有${items[0].pct}%${items[0].name}血统！`);
        } else if (items && items.length >= 1) {
          title = pickShortTitle([
            `救命！我竟有${items[0].pct}%${items[0].name}血统！`,
            `测出${items[0].pct}%${items[0].name}精神籍贯！`
          ], `${items[0].pct}%${items[0].name}精神籍贯`);
        }
        return {
          title: trimNoteTitle(title),
          content: buildDnaShareText().slice(0, 1000)
        };
      }

      function getCityShortName(cityName) {
        return String(cityName || '').split('/')[0].replace(/\s+/g, '');
      }

      function buildTicketShareText(tc, targetType) {
        const typeText = targetType === 'postcard'
          ? '16-bit 像素明信片'
          : (targetType === 'boarding' ? '隐藏登机牌' : '灵魂火车票');
        const modePrefix = state.treasureMode === 'same' ? '同频老家' : '反差逃离';
        const hashCity = getCityShortName(tc.city);
        return (
          `测完精神籍贯，领到一张${modePrefix}去【${tc.city} · ${tc.name}】的${typeText}！\n` +
          `📍 ${tc.landmark}\n` +
          `✨ ${tc.cityReason}\n` +
          `还没出发就已经被「${tc.specs[0].name}」和「${tc.specs[1].name}」馋哭了😂\n` +
          `有没有去过 ${tc.city} 的姐妹，评论区求安利或避坑👇\n\n` +
          `#测测你的精神籍贯 #${hashCity}旅游 #小众宝藏城市 #地方特产推荐`
        );
      }

      function buildTicketGuideNoteText(tc, targetType) {
        const typeText = targetType === 'postcard'
          ? '像素明信片'
          : (targetType === 'boarding' ? '隐藏登机牌' : '灵魂火车票');
        const hashCity = getCityShortName(tc.city);
        const itinLines = (tc.itin || []).map((line, idx) => `Day${idx + 1}：${line}`).join('\n');
        return (
          `测出我的天选之城是【${tc.city} · ${tc.name}】，顺手收下这张${typeText}！\n` +
          `🌤️ 推荐出行：${tc.season}\n` +
          `🛍️ 必尝风味：${tc.specs[0].name}（${tc.specs[0].price}）、${tc.specs[1].name}（${tc.specs[1].price}）\n` +
          `🗺️ 3天2晚微路线：\n${itinLines}\n` +
          `去过 ${tc.city} 的朋友快来评论区补充隐藏玩法👇\n\n` +
          `#测测你的精神籍贯 #${hashCity}攻略 #小众旅行目的地 #地方特产推荐`
        );
      }

      function buildTicketNotePayload(tc, targetType, includeGuide) {
        const shortCity = getCityShortName(tc.city);
        const isSame = state.treasureMode === 'same';
        if (includeGuide) {
          const guideCandidates = isSame
            ? [
                `魂穿老家${shortCity}！3天2晚宝藏攻略码住`,
                `魂穿${shortCity}！3天2晚宝藏攻略码住`,
                `码住！${shortCity}3天2晚宝藏微攻略`
              ]
            : [
                `想逃去${shortCity}！3天2晚宝藏攻略码住`,
                `想去${shortCity}！3天2晚宝藏攻略码住`,
                `码住！${shortCity}3天2晚宝藏微攻略`
              ];
          return {
            title: pickShortTitle(guideCandidates, `${shortCity}3天2晚宝藏攻略`),
            content: buildTicketGuideNoteText(tc, targetType).slice(0, 1000)
          };
        }
        const candidatesMap = isSame
          ? {
              postcard: [
                `灵魂原籍竟在${shortCity}！像素明信片太绝`,
                `灵魂原籍在${shortCity}！像素明信片`,
                `天选老家${shortCity}｜像素明信片`
              ],
              boarding: [
                `精神回老家！领到去${shortCity}的专属机票`,
                `领到去${shortCity}的专属登机牌！`,
                `飞往灵魂老家${shortCity}的登机牌`
              ],
              train: [
                `灵魂归乡！领到开往${shortCity}的专属车票`,
                `领到开往${shortCity}的专属火车票！`,
                `开往灵魂老家${shortCity}的火车票`
              ]
            }
          : {
              postcard: [
                `想去${shortCity}的心到达顶峰！像素明信片`,
                `想去${shortCity}看看！像素明信片太绝`,
                `想去${shortCity}｜像素旅行明信片`
              ],
              boarding: [
                `谁懂！收到去${shortCity}的单程机票太想飞`,
                `收到去${shortCity}的单程机票太想飞`,
                `领到去${shortCity}的隐藏登机牌！`
              ],
              train: [
                `精神逃离！坐上开往${shortCity}的绿皮专列`,
                `坐上开往${shortCity}的绿皮专列！`,
                `坐上开往${shortCity}的灵魂火车票`
              ]
            };
        return {
          title: pickShortTitle(candidatesMap[targetType] || [], `天选之城｜${shortCity}`),
          content: buildTicketShareText(tc, targetType).slice(0, 1000)
        };
      }

      // 统一极速打开笔记发送预览弹窗（预渲染命中 <1ms 秒开；弹窗内提供发送笔记 + 保存图片 + 复制文案）
      async function publishNoteDirect(options) {
        if (state.isPostingNote) return;
        sfxClick();
        const btn = options && options.btn;
        const kind = options && options.kind;
        const includeGuide = !!(options && options.includeGuide);
        if (!state.dnaResult) return;

        const tStart = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
        state.isPostingNote = true;
        const origLabel = btn ? btn.textContent : '';
        if (btn) {
          btn.disabled = true;
          btn.classList.add('is-loading');
          btn.textContent = '⏳ 正在准备笔记预览...';
        }

        const mySeq = ++exportSeq;
        let cacheKey = '';
        let renderFn = null;
        let notePayload = { title: '测测你的精神籍贯', content: '' };
        let filename = '我的精神籍贯.jpg';
        let modalTitle = '笔记发送预览';
        let saveBtnLabel = '💾 保存成分图';

        if (kind === 'dna') {
          const top1 = state.dnaResult.items[0];
          cacheKey = getDnaShareCacheKey();
          renderFn = async (canvas, preferPng) => {
            drawDnaShareCardToCanvas(canvas);
            return encodeCanvasFast(canvas, preferPng);
          };
          notePayload = buildDnaNotePayload();
          filename = `我的精神籍贯_${top1.pct}${top1.name}.jpg`;
          modalTitle = '精神籍贯笔记预览';
          saveBtnLabel = '💾 保存成分图';
        } else {
          const tc = getCurrentTreasureProv();
          if (!tc) {
            state.isPostingNote = false;
            if (btn) { btn.disabled = false; btn.classList.remove('is-loading'); btn.textContent = origLabel; }
            return;
          }
          const targetType = state.ticketType;
          const totalPool = (state.treasureQueue && state.treasureQueue.length) ? state.treasureQueue.length : TREASURE_CITIES.length;
          const rankNum = (state.treasureIdx % totalPool) + 1;
          cacheKey = getTicketShareCacheKey(tc, targetType, rankNum);
          renderFn = (canvas, preferPng) => drawTicketShareCardAsync(canvas, tc, targetType, rankNum, preferPng);
          notePayload = buildTicketNotePayload(tc, targetType, includeGuide);
          const typeCn = targetType === 'postcard' ? '明信片' : (targetType === 'boarding' ? '登机牌' : '火车票');
          filename = `天选之城_${tc.city}_${typeCn}.jpg`;
          modalTitle = includeGuide ? `${tc.city}攻略笔记预览` : `${tc.city}${typeCn}笔记预览`;
          saveBtnLabel = `💾 保存${typeCn}`;
        }

        const wasPrewarmed = !!(cacheKey && sharePrepCache.has(cacheKey) && sharePrepCache.get(cacheKey).mediaUrl);

        try {
          const asset = await prepareShareAsset(cacheKey, renderFn, false);
          if (mySeq !== exportSeq) return;
          if (!asset || !asset.mediaUrl) {
            showToast('配图准备失败，请重试');
            return;
          }

          const miniTool = window.xhs && window.xhs.miniTool;
          const canPost = !!(miniTool && typeof miniTool.postNote === 'function');
          const tReady = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
          window.__LAST_PUBLISH_TIMING__ = {
            kind: kind,
            includeGuide: includeGuide,
            wasPrewarmed: wasPrewarmed,
            prepMs: Math.round((tReady - tStart) * 10) / 10,
            hasFilePath: !!asset.filePath,
            dataUrlKb: asset.dataUrl ? Math.round(asset.dataUrl.length / 1024) : 0,
            title: notePayload.title,
            contentLen: notePayload.content.length,
            saveBtnLabel: saveBtnLabel,
            canPost: canPost
          };

          openSharePreview(
            asset.dataUrl || asset.mediaUrl,
            filename,
            modalTitle,
            false,
            document.getElementById('share-canvas'),
            notePayload,
            asset.mediaUrl,
            cacheKey,
            saveBtnLabel,
            renderFn
          );
        } finally {
          state.isPostingNote = false;
          if (btn) {
            btn.disabled = false;
            btn.classList.remove('is-loading');
            btn.textContent = origLabel;
          }
        }
      }

      // ============================================================
      // 7. 事件绑定与初始化
      // ============================================================
      document.getElementById('btn-start').addEventListener('click', startGame);

      document.getElementById('btn-quiz-back').addEventListener('click', undoLastStep);
      document.getElementById('btn-undo-step').addEventListener('click', undoLastStep);

      document.getElementById('btn-sound').addEventListener('click', () => {
        soundEnabled = !soundEnabled;
        document.getElementById('sound-icon').textContent = soundEnabled ? '🔊' : '🔇';
        document.getElementById('sound-label').textContent = soundEnabled ? '音效开' : '已静音';
        if (soundEnabled) sfxClick();
      });

      // 结果页 -> 进入独立隐藏目的地页（有机场直达机票，无机场直达车票）
      elBtnOpenTreasure.addEventListener('click', () => {
        sfxClick();
        const prov = getCurrentTreasureProv();
        if (prov) state.ticketType = prov.hasAirport ? 'boarding' : 'train';
        renderTreasureCard();
        switchView('treasure');
      });
      document.getElementById('btn-treasure-back').addEventListener('click', () => {
        sfxClick();
        switchView('result');
      });

      // 仿真登机牌 / 火车票切换
      elTabPostcard.addEventListener('click', () => { sfxClick(); applyTicketType('postcard'); });
      elTabBoarding.addEventListener('click', () => { sfxClick(); applyTicketType('boarding'); });
      elTabTrain.addEventListener('click', () => { sfxClick(); applyTicketType('train'); });
      elTreasureModeBtns.forEach(btn => {
        btn.addEventListener('click', () => setTreasureMode(btn.dataset.treasureMode));
      });

      bindHorizontalSwipe(document.getElementById('teaser-card-stage'), () => stepTreasureCity(1), () => stepTreasureCity(-1));
      bindHorizontalSwipe(document.getElementById('treasure-swipe-stage'), () => stepTreasureCity(1), () => stepTreasureCity(-1));

      const elBtnPublishDna = document.getElementById('btn-download-card');
      const elBtnPublishTicket = document.getElementById('btn-download-ticket');
      const elBtnPublishGuide = document.getElementById('btn-copy-ticket-text');

      if (elBtnPublishDna) {
        elBtnPublishDna.addEventListener('click', () => {
          publishNoteDirect({ btn: elBtnPublishDna, kind: 'dna', includeGuide: false });
        });
      }
      if (elBtnPublishTicket) {
        elBtnPublishTicket.addEventListener('click', () => {
          publishNoteDirect({ btn: elBtnPublishTicket, kind: 'ticket', includeGuide: false });
        });
      }
      if (elBtnPublishGuide) {
        elBtnPublishGuide.addEventListener('click', () => {
          publishNoteDirect({ btn: elBtnPublishGuide, kind: 'ticket', includeGuide: true });
        });
      }

      // 发送笔记预览弹窗控制
      function closeShareModal() {
        sfxClick();
        elShareModal.classList.add('hidden');
        if (elSharePreviewImg) elSharePreviewImg.removeAttribute('src');
        state.lastShareCanvas = null;
        state.lastShareMediaUrl = null;
        state.lastShareRenderFn = null;
        revokeShareObjectUrl();
      }
      document.getElementById('btn-close-modal').addEventListener('click', closeShareModal);
      document.getElementById('btn-modal-close-bottom').addEventListener('click', closeShareModal);
      elShareModal.addEventListener('click', (e) => { if (e.target === elShareModal) closeShareModal(); });

      if (elBtnShareSaveAlbum) {
        elBtnShareSaveAlbum.addEventListener('click', async () => {
          sfxClick();
          const miniTool = window.xhs && window.xhs.miniTool;
          if (!miniTool || typeof miniTool.saveImageToPhotosAlbum !== 'function') {
            showToast('请长按上方图片或截屏保存 ✨');
            return;
          }
          const clientBv = await getBuildVersion();
          if (clientBv !== null && !isClientVersionAtLeast(clientBv, 9420)) {
            showToast('当前小红书版本暂不支持保存相册，请直接截屏 ✨');
            return;
          }
          const origText = elBtnShareSaveAlbum.textContent;
          elBtnShareSaveAlbum.disabled = true;
          elBtnShareSaveAlbum.classList.add('is-loading');
          elBtnShareSaveAlbum.textContent = '⏳ 保存中...';
          try {
            let media = state.lastShareMediaUrl;
            if (!media && state.lastShareCanvas) {
              const dataUrl = encodeCanvasFast(state.lastShareCanvas, false);
              media = (await writeTempFileFast(dataUrl)) || dataUrl;
            }
            if (!media) {
              showToast('图片准备失败，请重试');
              return;
            }
            try {
              await miniTool.saveImageToPhotosAlbum({ filePath: media });
              showToast('已保存到系统相册 ✨');
            } catch (_) {
              if (state.lastShareCacheKey && state.lastShareRenderFn) {
                const fresh = await prepareShareAsset(state.lastShareCacheKey, state.lastShareRenderFn, true);
                if (fresh && fresh.mediaUrl) {
                  state.lastShareMediaUrl = fresh.mediaUrl;
                  try {
                    await miniTool.saveImageToPhotosAlbum({ filePath: fresh.mediaUrl });
                    showToast('已保存到系统相册 ✨');
                    return;
                  } catch (_) {}
                }
              }
              showToast('保存未完成，请检查相册权限或直接截屏');
            }
          } finally {
            elBtnShareSaveAlbum.disabled = false;
            elBtnShareSaveAlbum.classList.remove('is-loading');
            elBtnShareSaveAlbum.textContent = origText;
          }
        });
      }

      function isTouchCopyEnv() {
        return ('ontouchstart' in window) || (typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0);
      }

      function selectNodeTextRange(node) {
        if (!node || typeof document.createRange !== 'function' || typeof window.getSelection !== 'function') return false;
        try {
          const range = document.createRange();
          range.selectNodeContents(node);
          const sel = window.getSelection();
          if (sel) {
            sel.removeAllRanges();
            sel.addRange(range);
            return true;
          }
        } catch (_) {}
        return false;
      }

      function selectShareTextareaContent() {
        if (!elShareNoteContentPreview) return;
        if (elShareNoteTitlePreview) elShareNoteTitlePreview.classList.remove('is-selected');
        elShareNoteContentPreview.classList.add('is-selected');
        try {
          const sel = typeof window.getSelection === 'function' ? window.getSelection() : null;
          if (sel && typeof sel.removeAllRanges === 'function') sel.removeAllRanges();
        } catch (_) {}
        try {
          if (typeof elShareNoteContentPreview.scrollIntoView === 'function') {
            elShareNoteContentPreview.scrollIntoView({ block: 'nearest' });
          }
        } catch (_) {}
        const applyRange = () => {
          try {
            try { elShareNoteContentPreview.focus({ preventScroll: true }); } catch (_) { elShareNoteContentPreview.focus(); }
            elShareNoteContentPreview.select();
            if (typeof elShareNoteContentPreview.setSelectionRange === 'function') {
              elShareNoteContentPreview.setSelectionRange(0, elShareNoteContentPreview.value.length);
            }
          } catch (_) {}
        };
        applyRange();
        setTimeout(() => {
          if (elShareModal.classList.contains('hidden')) return;
          if (elShareNoteContentPreview.selectionStart === elShareNoteContentPreview.selectionEnd && elShareNoteContentPreview.value.length > 0) {
            applyRange();
          }
        }, 30);
      }

      if (elShareNoteTitlePreview) {
        elShareNoteTitlePreview.addEventListener('click', () => {
          sfxClick();
          if (elShareNoteContentPreview) elShareNoteContentPreview.classList.remove('is-selected');
          elShareNoteTitlePreview.classList.add('is-selected');
          selectNodeTextRange(elShareNoteTitleText || elShareNoteTitlePreview);
          showToast(isTouchCopyEnv() ? '已全选标题，点击弹出菜单「复制」即可 📋' : '已全选标题，按 Ctrl+C / ⌘+C 复制 📋');
        });
      }

      if (elShareNoteContentPreview) {
        elShareNoteContentPreview.addEventListener('blur', () => {
          elShareNoteContentPreview.classList.remove('is-selected');
        });
      }

      if (elBtnShareCopyText) {
        elBtnShareCopyText.addEventListener('click', () => {
          sfxClick();
          if (!elShareNoteContentPreview) return;
          selectShareTextareaContent();
          showToast(isTouchCopyEnv() ? '已全选正文，点击弹出菜单「复制」即可 📋' : '已全选正文，按 Ctrl+C / ⌘+C 复制 📋');
        });
      }

      if (elBtnSharePostNote) {
        elBtnSharePostNote.addEventListener('click', async () => {
          sfxClick();
          const miniTool = window.xhs && window.xhs.miniTool;
          if (!miniTool || typeof miniTool.postNote !== 'function') {
            showToast('请在小红书小工具内发送，当前可保存图片或复制文案');
            return;
          }
          const origText = elBtnSharePostNote.textContent;
          elBtnSharePostNote.disabled = true;
          elBtnSharePostNote.classList.add('is-loading');
          elBtnSharePostNote.textContent = '⏳ 正在唤起发笔记...';
          try {
            let media = state.lastShareMediaUrl;
            if (!media && state.lastShareCanvas) {
              const dataUrl = encodeCanvasFast(state.lastShareCanvas, false);
              media = (await writeTempFileFast(dataUrl)) || dataUrl;
            }
            if (!media) {
              showToast('配图准备失败，请重试');
              return;
            }
            const payload = {
              title: trimNoteTitle(state.lastShareNoteTitle),
              content: String(state.lastShareNoteContent || '').slice(0, 1000),
              pageType: 'photo_publish',
              mediaInfo: { image_resources: [{ url: media }] }
            };
            try {
              await miniTool.postNote(payload);
            } catch (_) {
              if (state.lastShareCacheKey && state.lastShareRenderFn) {
                const fresh = await prepareShareAsset(state.lastShareCacheKey, state.lastShareRenderFn, true);
                if (fresh && fresh.mediaUrl) {
                  state.lastShareMediaUrl = fresh.mediaUrl;
                  try {
                    await miniTool.postNote({
                      title: payload.title,
                      content: payload.content,
                      pageType: 'photo_publish',
                      mediaInfo: { image_resources: [{ url: fresh.mediaUrl }] }
                    });
                    return;
                  } catch (_) {}
                }
              }
              showToast('唤起发布页失败，可先保存图片并复制文案发布');
            }
          } finally {
            elBtnSharePostNote.disabled = false;
            elBtnSharePostNote.classList.remove('is-loading');
            elBtnSharePostNote.textContent = origText;
          }
        });
      }


      document.getElementById('btn-feedback-correct').addEventListener('click', () => {
        sfxClick();
        if (state.isMysteryEnding) {
          showToast('你藏得太深啦！点右边亮出真实老家吧 😂');
          elFbPicker.classList.remove('hidden');
          return;
        }
        recordFeedback(state.dnaResult.items[0].id, true);
      });
      document.getElementById('btn-feedback-wrong').addEventListener('click', () => {
        sfxClick();
        elFbPicker.classList.toggle('hidden');
      });

      document.getElementById('btn-restart').addEventListener('click', () => { closeScratchReveal(true); closeTicketPopModal(true); startGame(); });
      document.getElementById('btn-brand-home').addEventListener('click', () => {
        if (quizTransitionTimer) {
          clearTimeout(quizTransitionTimer);
          quizTransitionTimer = null;
        }
        gameSessionId += 1;
        state.isTransitioning = false;
        closeScratchReveal(true);
        closeTicketPopModal(true);
        sfxClick();
        switchView('home');
      });

      detectFlexGapSupport();
      initContainerWindowAvoidance();
      loadStorage();
      updateStats();
      document.addEventListener('visibilitychange', syncPixelAnimState);
      buildProvincePicker();
    })();
  