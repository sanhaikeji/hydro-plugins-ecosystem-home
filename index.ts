import { Context, Handler, PRIV } from 'hydrooj';
import {
    BADGE_DEFS, KIND_DESC, KIND_LABEL, THRESHOLDS, TIER_LABEL, UNIT,
    checkAndGrant, ensureBadges, getBadgeWall, getStats, getUserBadges,
    nextThreshold, resolveLevel, scanAll,
} from './badge-rules';
import { renderEmblem } from './emblem';

class EcosystemHomeHandler extends Handler {
    async get() {
        this.response.template = 'ecosystem_home.html';
        this.response.body = {};
    }
}

const KINDS = ['solution', 'problem', 'plugin'] as const;

class EcosystemBadgeHandler extends Handler {
    async get() {
        await ensureBadges();
        const stats = await getStats();
        const uid = this.user._id;
        if (uid) await checkAndGrant(uid, stats);

        const owned = uid ? await getUserBadges(uid) : [];
        const ownedIds = new Set(owned.map((o) => o.id));
        const wall = await getBadgeWall();
        const wallById = new Map(wall.map((w) => [w.def.id, w]));

        // 当前选中的勋章：?id=NNN，缺省取第一枚
        const raw = Number(this.args.id);
        const current = BADGE_DEFS.find((d) => d.id === raw) || BADGE_DEFS[0];

        const progress = {} as Record<string, { count: number; level: number; next: any }>;
        for (const kind of ['solution', 'problem'] as const) {
            const count = uid ? (stats[kind].get(uid) || 0) : 0;
            progress[kind] = {
                count,
                level: resolveLevel(kind, count),
                next: nextThreshold(kind, count),
            };
        }

        const nav = KINDS.map((kind) => ({
            kind,
            label: KIND_LABEL[kind],
            items: BADGE_DEFS.filter((d) => d.kind === kind).map((d) => ({
                id: d.id,
                name: d.name,
                tier: d.tier,
                level: d.level,
                font: d.font,
                emblem: renderEmblem(d.kind, d.level),
                owned: ownedIds.has(d.id),
                active: d.id === current.id,
            })),
        }));

        const cur = wallById.get(current.id);
        const isAuto = current.kind !== 'plugin';
        const pk = isAuto ? progress[current.kind as 'solution' | 'problem'] : null;
        const myCount = pk ? pk.count : 0;

        this.response.template = 'ecosystem_badge.html';
        this.response.body = {
            nav,
            current: {
                id: current.id,
                kind: current.kind,
                kindLabel: KIND_LABEL[current.kind],
                level: current.level,
                name: current.name,
                tier: current.tier,
                title: current.title,
                desc: KIND_DESC[current.kind],
                font: current.font,
                emblem: renderEmblem(current.kind, current.level),
                owned: ownedIds.has(current.id),
                isAuto,
                unit: isAuto ? UNIT[current.kind as 'solution' | 'problem'] : '',
                need: isAuto ? THRESHOLDS[current.kind as 'solution' | 'problem'][current.level - 1] : 0,
                count: pk ? pk.count : 0,
                myLevel: pk ? pk.level : 0,
                stages: isAuto ? THRESHOLDS[current.kind as 'solution' | 'problem'].map((need, i, arr) => {
                    const prev = i === 0 ? 0 : arr[i - 1];
                    const span = need - prev;
                    const pct = myCount >= need ? 100
                        : Math.max(0, Math.min(100, Math.round(((myCount - prev) / span) * 100)));
                    return {
                        level: i + 1,
                        have: Math.max(0, Math.min(need, myCount)),
                        tier: TIER_LABEL[i],
                        need,
                        pct,
                        done: myCount >= need,
                        current: myCount < need && myCount >= prev,
                    };
                }) : [],
                next: pk ? pk.next : null,
                nextName: pk && pk.next ? (
                    BADGE_DEFS.find((d) => d.kind === current.kind && d.level === pk.next!.level) || {}
                ).name : '',
                holders: cur ? cur.users : [],
            },
            myList: owned.map((d) => ({
                id: d.id, name: d.name, tier: d.tier, font: d.font,
                kind: d.kind, level: d.level,
                emblem: renderEmblem(d.kind, d.level),
            })),
            total: owned.length,
            isAdmin: this.user.hasPriv(PRIV.PRIV_EDIT_SYSTEM),
            tierLabel: TIER_LABEL,
        };
    }
}

class EcosystemBadgeScanHandler extends Handler {
    async post() {
        if (!this.user.hasPriv(PRIV.PRIV_EDIT_SYSTEM)) {
            this.response.status = 403;
            return;
        }
        const results = await scanAll();
        this.response.body = { ok: true, affected: results.length, results };
    }
}

export async function apply(ctx: Context) {
    ctx.Route('ecosystem_home', '/ecosystem', EcosystemHomeHandler, PRIV.PRIV_USER_PROFILE);
    ctx.Route('ecosystem_badge', '/ecosystem/badge', EcosystemBadgeHandler, PRIV.PRIV_USER_PROFILE);
    ctx.Route('ecosystem_badge_scan', '/ecosystem/badge/scan', EcosystemBadgeScanHandler, PRIV.PRIV_EDIT_SYSTEM);
    ctx.injectUI('UserDropdown', 'ecosystem_home', {
        icon: 'global',
        displayName: '生态共建',
    });

    ctx.on('app/started', async () => {
        try {
            await ensureBadges();
        } catch (e) {
            // ensureBadges 失败不影响启动
        }
    });
}
