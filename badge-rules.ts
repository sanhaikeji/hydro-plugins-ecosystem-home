import { db } from 'hydrooj';

export type BadgeKind = 'solution' | 'problem' | 'plugin';
export type BadgeLevel = 1 | 2 | 3 | 0;

export interface BadgeDef {
    id: number;
    kind: BadgeKind;
    level: BadgeLevel;
    short: string;
    bg: string;
    font: string;
    name: string;
    title: string;
    tier: string;
    content: string;
}

/** 分类名 */
export const KIND_LABEL: Record<BadgeKind, string> = {
    solution: '题解共建',
    problem: '题库共建',
    plugin: '插件共建',
};

/** 分类一句话说明 */
export const KIND_DESC: Record<BadgeKind, string> = {
    solution: '撰写优质题解。单篇题解获得 5 人及以上点赞，即计为一篇优质题解。',
    problem: '命制优质题目。一道题目被 5 名及以上不同用户 AC，即计为一道优质题目（仅统计主题库）。',
    plugin: '为站点开发插件。本类不自动判定，由管理员审核后授予。',
};

/** 等级名 */
export const TIER_LABEL = ['初阶', '进阶', '高阶'];

/** 各类型各等级所需数量；plugin 不自动判定 */
export const THRESHOLDS: Record<'solution' | 'problem', number[]> = {
    solution: [2, 4, 10],
    problem: [3, 10, 30],
};

/** 达标条件的文字说明 */
export const UNIT: Record<'solution' | 'problem', string> = {
    solution: '篇优质题解',
    problem: '道优质题目',
};

const SOL_NAMES = ['落笔', '成章', '生花'];
const PRB_NAMES = ['基石', '梁柱', '殿堂'];
const PLG_NAMES = ['啮合', '联动', '运转'];
const SOL_SHORT = ['笔', '章', '花'];
const PRB_SHORT = ['石', '柱', '堂'];
const PLG_SHORT = ['啮', '联', '转'];

// 绿色的三段深浅，用于徽章底色（越高级越深）
const SOL_BG = ['#f2f6f0', '#dfe9da', '#c5d6bd'];
const SOL_FONT = ['#7d9477', '#587252', '#33452f'];
const PRB_BG = ['#f5f5ef', '#e8e7d8', '#d3d1b9'];
const PRB_FONT = ['#8b8a72', '#6a6850', '#43422f'];
const PLG_BG = ['#f1f4f6', '#dde5ea', '#c2ced7'];
const PLG_FONT = ['#7e8d9a', '#576a7a', '#33414d'];

function mk(kind: 'solution' | 'problem', level: 1 | 2 | 3): BadgeDef {
    const names = kind === 'solution' ? SOL_NAMES : PRB_NAMES;
    const shorts = kind === 'solution' ? SOL_SHORT : PRB_SHORT;
    const bgs = kind === 'solution' ? SOL_BG : PRB_BG;
    const fonts = kind === 'solution' ? SOL_FONT : PRB_FONT;
    const tier = TIER_LABEL[level - 1];
    const name = names[level - 1];
    const unit = UNIT[kind];
    const need = THRESHOLDS[kind][level - 1];
    return {
        id: 100 + (kind === 'solution' ? 0 : 3) + level,
        kind,
        level,
        short: shorts[level - 1],
        bg: bgs[level - 1],
        font: fonts[level - 1],
        name,
        tier,
        title: `生态共建 · ${KIND_LABEL[kind].replace('共建', '')}${tier}「${name}」`,
        content: [
            `**${KIND_LABEL[kind]} ${tier} · ${name}**`,
            '',
            KIND_DESC[kind],
            '',
            `累计达到 **${need}** ${unit}，即可获得本勋章。`,
            '',
            '达到更高一阶后，本勋章自动收回，只保留最高阶。',
        ].join('\n'),
    };
}

function mkPlugin(level: 1 | 2 | 3, desc: string): BadgeDef {
    const tier = TIER_LABEL[level - 1];
    const name = PLG_NAMES[level - 1];
    return {
        id: 106 + level,
        kind: 'plugin',
        level,
        short: PLG_SHORT[level - 1],
        bg: PLG_BG[level - 1],
        font: PLG_FONT[level - 1],
        name,
        tier,
        title: `生态共建 · 插件${tier}「${name}」`,
        content: [
            `**插件共建 ${tier} · ${name}**`,
            '',
            desc,
            '',
            '本类不发自动判定，由管理员审核后授予。',
        ].join('\n'),
    };
}

export const BADGE_DEFS: BadgeDef[] = [
    mk('solution', 1),
    mk('solution', 2),
    mk('solution', 3),
    mk('problem', 1),
    mk('problem', 2),
    mk('problem', 3),
    mkPlugin(1, '为站点开发或维护了一个可用插件。'),
    mkPlugin(2, '持续贡献多个插件，或独立完成一项较大的功能建设。'),
    mkPlugin(3, '长期、系统性地建设站点生态，是生态的支柱之一。'),
];

const collBadge = db.collection('badge');
const collUserBadge = db.collection('user.badge');
const collUser = db.collection('user');
const collDoc = db.collection('document');
const collDocStatus = db.collection('document.status');
const collRecord = db.collection('record');

/** 确保 9 枚勋章本体存在于 badge 集合（并同步名称/配色） */
export async function ensureBadges(): Promise<void> {
    await Promise.all(BADGE_DEFS.map(async (def) => {
        const exists = await collBadge.findOne({ _id: def.id });
        if (exists) {
            await collBadge.updateOne({ _id: def.id }, {
                $set: {
                    short: def.short,
                    title: def.title,
                    backgroundColor: def.bg,
                    fontColor: def.font,
                    content: def.content,
                },
            } as any);
            return;
        }
        await collBadge.insertOne({
            _id: def.id,
            short: def.short,
            title: def.title,
            backgroundColor: def.bg,
            fontColor: def.font,
            content: def.content,
            users: [],
            createAt: new Date(),
        } as any);
    }));
}

export interface Stats {
    solution: Map<number, number>;
    problem: Map<number, number>;
}

let cache: { at: number; data: Stats } | null = null;
const TTL = 60 * 1000;

export async function getStats(force = false): Promise<Stats> {
    if (!force && cache && Date.now() - cache.at < TTL) return cache.data;

    const [solRows, prRows] = await Promise.all([
        // 优质题解：单篇至少 5 个好评（document.status.vote=1），与题解页赞踩一致
        collDocStatus.aggregate([
            { $match: { docType: 11, vote: 1 } },
            { $group: { _id: '$docId', up: { $sum: 1 } } },
            { $match: { up: { $gte: 5 } } },
            {
                $lookup: {
                    from: 'document',
                    let: { did: '$_id' },
                    pipeline: [
                        { $match: { docType: 11, $expr: { $eq: ['$docId', '$$did'] } } },
                        { $project: { owner: 1 } },
                    ],
                    as: 'sol',
                },
            },
            { $unwind: '$sol' },
            { $group: { _id: '$sol.owner', n: { $sum: 1 } } },
        ]).toArray(),
        collRecord.aggregate([
            { $match: { domainId: 'system', status: 1 } },
            { $group: { _id: { pid: '$pid', uid: '$uid' } } },
            { $group: { _id: '$_id.pid', ac: { $sum: 1 } } },
            { $match: { ac: { $gte: 5 } } },
            {
                $lookup: {
                    from: 'document',
                    let: { p: '$_id' },
                    pipeline: [
                        { $match: { docType: 10, domainId: 'system', $expr: { $eq: ['$docId', '$$p'] } } },
                        { $project: { owner: 1 } },
                    ],
                    as: 'doc',
                },
            },
            { $unwind: '$doc' },
            { $group: { _id: '$doc.owner', n: { $sum: 1 } } },
        ], { allowDiskUse: true }).toArray(),
    ]);

    const solution = new Map<number, number>();
    for (const r of solRows) if (r._id != null) solution.set(Number(r._id), r.n);
    const problem = new Map<number, number>();
    for (const r of prRows) if (r._id != null) problem.set(Number(r._id), r.n);

    const data: Stats = { solution, problem };
    cache = { at: Date.now(), data };
    return data;
}

export function resolveLevel(kind: 'solution' | 'problem', count: number): BadgeLevel {
    const th = THRESHOLDS[kind];
    let level: BadgeLevel = 0;
    for (let i = 0; i < th.length; i++) if (count >= th[i]) level = (i + 1) as BadgeLevel;
    return level;
}

export function nextThreshold(kind: 'solution' | 'problem', count: number): { level: number; need: number } | null {
    const th = THRESHOLDS[kind];
    for (let i = 0; i < th.length; i++) if (count < th[i]) return { level: i + 1, need: th[i] };
    return null;
}

async function revoke(uid: number, badgeId: number): Promise<boolean> {
    const had = await collUserBadge.findOne({ owner: uid, badgeId });
    if (!had) return false;
    await collUserBadge.deleteOne({ owner: uid, badgeId });
    await collBadge.updateOne({ _id: badgeId }, { $pull: { users: uid } } as any);
    return true;
}

async function grant(uid: number, def: BadgeDef): Promise<boolean> {
    const had = await collUserBadge.findOne({ owner: uid, badgeId: def.id });
    if (had) return false;
    await collUserBadge.insertOne({ owner: uid, badgeId: def.id, getAt: new Date() } as any);
    await collBadge.updateOne({ _id: def.id }, { $addToSet: { users: uid } } as any);
    return true;
}

export interface GrantResult {
    kind: 'solution' | 'problem';
    level: BadgeLevel;
    granted: number[];
    revoked: number[];
}

/** 实时判定并授勋：只保留最高等级 */
export async function checkAndGrant(uid: number, stats?: Stats): Promise<GrantResult[]> {
    if (!uid) return [];
    const st = stats || await getStats();
    const out: GrantResult[] = [];
    for (const kind of ['solution', 'problem'] as const) {
        const count = st[kind].get(uid) || 0;
        const level = resolveLevel(kind, count);
        const defs = BADGE_DEFS.filter((d) => d.kind === kind);
        const granted: number[] = [];
        const revoked: number[] = [];
        for (const def of defs) {
            if (level > 0 && def.level === level) {
                if (await grant(uid, def)) granted.push(def.id);
            } else if (await revoke(uid, def.id)) {
                revoked.push(def.id);
            }
        }
        out.push({ kind, level, granted, revoked });
    }
    return out;
}

/** 全站扫描（管理员触发） */
export async function scanAll(): Promise<{ uid: number; changes: GrantResult[] }[]> {
    const st = await getStats(true);
    const uids = new Set<number>([...st.solution.keys(), ...st.problem.keys()]);
    const results: { uid: number; changes: GrantResult[] }[] = [];
    for (const uid of uids) {
        const changes = await checkAndGrant(uid, st);
        if (changes.some((c) => c.granted.length || c.revoked.length)) results.push({ uid, changes });
    }
    return results;
}

/** 读取某用户已获得的生态勋章 */
export async function getUserBadges(uid: number) {
    const rows = await collUserBadge.find({ owner: uid, badgeId: { $in: BADGE_DEFS.map((d) => d.id) } }).toArray();
    const ids = new Set(rows.map((r: any) => r.badgeId));
    return BADGE_DEFS.filter((d) => ids.has(d.id));
}

/** 勋章墙：每枚勋章的获得者 */
export async function getBadgeWall() {
    const badges = await collBadge.find({ _id: { $in: BADGE_DEFS.map((d) => d.id) } }).toArray();
    const byId = new Map<number, any>(badges.map((b: any) => [b._id, b]));
    const allUids = new Set<number>();
    for (const b of badges) for (const u of (b.users || [])) allUids.add(Number(u));
    const users = allUids.size
        ? await collUser.find({ _id: { $in: [...allUids] } }, { projection: { uname: 1 } }).toArray()
        : [];
    const unameById = new Map<number, string>(users.map((u: any) => [u._id, u.uname]));
    return BADGE_DEFS.map((def) => {
        const b = byId.get(def.id);
        const uids = ((b && b.users) || []).map(Number).sort((a: number, c: number) => a - c);
        return {
            def,
            users: uids.map((uid: number) => ({ uid, uname: unameById.get(uid) || `#${uid}` })),
            worn: uids.length,
        };
    });
}
