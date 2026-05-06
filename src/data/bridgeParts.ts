export type BridgePartId = "part1" | "part2" | "part3" | "part4" | "part5" | "part6";

export type Vector3Tuple = [number, number, number];

export type BridgePartDetail = {
  id: BridgePartId;
  name: string;
  structureRole: string;
  explodeDirection: string;
  explodeOffset: Vector3Tuple;
  commonDamage: string;
  repairSuggestion: string;
  teachingPrompt: string;
  color: string;
};

export const bridgePartConfig: Record<BridgePartId, BridgePartDetail> = {
  part1: {
    id: "part1",
    name: "桥梁前面挡板",
    structureRole: "作为桥面前侧边界，辅助保护桥面结构并形成视觉围护。",
    explodeDirection: "向前轻微移动",
    explodeOffset: [-0.55, 0, 0],
    commonDamage: "边角磨损、石材风化、局部松动或挡板与桥面连接处开裂。",
    repairSuggestion: "先记录病害位置和范围，再采用小范围补强与同质材料修补，避免整体替换造成历史信息丢失。",
    teachingPrompt: "观察前挡板与桥面的相对位置，理解桥面边界构件在安全防护和结构完整性中的辅助作用。",
    color: "#c48b45",
  },
  part2: {
    id: "part2",
    name: "桥梁后面挡板",
    structureRole: "作为桥面后侧边界，与前挡板共同形成桥面边缘防护结构。",
    explodeDirection: "向后轻微移动",
    explodeOffset: [0.55, 0, 0],
    commonDamage: "背水侧风化、接缝松动、局部缺损以及长期水汽造成的表层剥落。",
    repairSuggestion: "结合前后挡板对称关系进行勘察，优先稳定原构件，必要时进行可识别、可逆的局部修补。",
    teachingPrompt: "对比前后挡板的拆解方向，理解桥面两侧围护结构如何共同维持通行边界。",
    color: "#b77a3d",
  },
  part3: {
    id: "part3",
    name: "桥墩",
    structureRole: "支撑桥梁上部结构，承受桥面和栏杆传来的荷载。",
    explodeDirection: "保持原位",
    explodeOffset: [0, 0, 0],
    commonDamage: "基础沉降、水蚀冲刷、石缝扩大和局部承压破损。",
    repairSuggestion: "先评估承载安全和水流冲刷影响，再进行基础加固、排水疏导与裂隙灌浆等最小干预处理。",
    teachingPrompt: "桥墩是理解荷载传递终点的关键部件，可引导学生思考压力如何从桥面进入下部结构。",
    color: "#4a655e",
  },
  part4: {
    id: "part4",
    name: "右栏杆",
    structureRole: "保护行人安全，展示古桥栏杆构造和装饰特征。",
    explodeDirection: "向右轻微移动",
    explodeOffset: [0, 0, 0.55],
    commonDamage: "栏杆断裂、雕饰磨损、连接件松动以及人为触碰造成的边缘损伤。",
    repairSuggestion: "以安全防护和原真性保存为原则，先加固松动部位，对缺损处采用可辨识的补配方案。",
    teachingPrompt: "栏杆不是主要承重构件，但能帮助学生认识古桥兼具工程安全和文化表达的特点。",
    color: "#6ec7bd",
  },
  part5: {
    id: "part5",
    name: "左栏杆",
    structureRole: "保护行人安全，与右栏杆共同构成桥面两侧防护体系。",
    explodeDirection: "向左轻微移动",
    explodeOffset: [0, 0, -0.55],
    commonDamage: "栏板缺损、表面风化、连接松动和局部倾斜。",
    repairSuggestion: "与右栏杆形成整体评估，优先保留原构件，采用局部扶正、加固和可逆补配措施。",
    teachingPrompt: "左右栏杆的对应关系适合展示结构对称性，也能引出古桥公共安全与审美秩序的讨论。",
    color: "#7fd3c9",
  },
  part6: {
    id: "part6",
    name: "桥面",
    structureRole: "承载通行荷载，并将荷载传递给桥墩和下部结构。",
    explodeDirection: "向上轻微移动",
    explodeOffset: [0, 0.62, 0],
    commonDamage: "铺装磨损、石板松动、排水不畅和长期通行造成的局部凹陷。",
    repairSuggestion: "先梳理排水和通行荷载问题，再对松动铺装进行原位加固，控制过度翻新和大面积替换。",
    teachingPrompt: "桥面是荷载进入桥梁结构系统的入口，适合连接受力实验中“力从哪里来、往哪里走”的问题。",
    color: "#d9ab5b",
  },
};

export const bridgePartDetails = Object.values(bridgePartConfig);

export const bridgePartIds = bridgePartDetails.map((part) => part.id);

const compatibilityNameMap: Record<string, BridgePartId> = {
  frontpanel: "part1",
  frontboard: "part1",
  backpanel: "part2",
  rearpanel: "part2",
  backboard: "part2",
  pier: "part3",
  bridgepier: "part3",
  foundation: "part3",
  rightrailing: "part4",
  railingright: "part4",
  leftrail: "part5",
  leftrailing: "part5",
  railingleft: "part5",
  deck: "part6",
  bridgedeck: "part6",
  deckmain: "part6",
};

export function normalizeName(name: string) {
  return name.toLowerCase().replace(/[\s_-]+/g, "");
}

export function getPartIdByObjectName(name: string): BridgePartId | null {
  const normalized = normalizeName(name);

  if (bridgePartIds.includes(normalized as BridgePartId)) {
    return normalized as BridgePartId;
  }

  return compatibilityNameMap[normalized] ?? null;
}

export const defaultBridgePart = bridgePartConfig.part1;

export function getBridgePartDetail(id: BridgePartId) {
  return bridgePartConfig[id] ?? defaultBridgePart;
}
