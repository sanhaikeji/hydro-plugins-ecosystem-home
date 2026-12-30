import type { BadgeKind } from './badge-rules';

const f = (n: number) => n.toFixed(2);

/** 齿轮轮廓：齿顶/齿根交替的闭合折线 */
function gear(cx: number, cy: number, rRoot: number, rTip: number, teeth: number, phase = 0): string {
    const step = (Math.PI * 2) / teeth;
    const p = (a: number, r: number) => `${f(cx + Math.cos(a) * r)} ${f(cy + Math.sin(a) * r)}`;
    let d = '';
    for (let i = 0; i < teeth; i++) {
        const a = i * step + phase;
        d += (i ? 'L' : 'M') + p(a - step * 0.17, rTip);
        d += 'L' + p(a + step * 0.17, rTip);
        d += 'L' + p(a + step * 0.31, rRoot);
        d += 'L' + p(a + step * 0.69, rRoot);
    }
    return `${d}Z`;
}

/* ── 题解：钢笔尖 ─────────────────────────────────────────── */
// 窄平顶 → 肩部外扩 → 长锥收敛成铱粒；通气孔靠上，笔缝通到底
const NIB_BODY = 'M27 13.4H37C38.4 13.4 39.6 14.3 40.1 15.6'
    + 'C40.9 17.5 41.2 19.9 40.5 22'
    + 'L33.4 45.2C32.9 46.3 32.5 46.9 32 47.2'
    + 'C31.5 46.9 31.1 46.3 30.6 45.2'
    + 'L23.5 22'
    + 'C22.8 19.9 23.1 17.5 23.9 15.6'
    + 'C24.4 14.3 25.6 13.4 27 13.4Z';
const NIB_SLIT = 'M32 20.2V43.6';
const NIB_HOLE = 'M32 17.2a1.85 1.85 0 1 0 .01 0Z';
// 高阶「生花」：笔锋两侧各抽出两缕外扩的笔意，取「落笔生花」之势
const NIB_BLOOM = 'M22.2 25.6C19.2 28.4 17.4 31.9 17.2 35.6'
    + 'M41.8 25.6C44.8 28.4 46.6 31.9 46.8 35.6'
    + 'M22.6 31.2C20.9 33.4 20.1 35.8 20 38.2'
    + 'M41.4 31.2C43.1 33.4 43.9 35.8 44 38.2';

/* ── 题库：基石 / 梁柱 / 殿堂 ─────────────────────────────── */
// 基石：等轴立方块的三个可见面
const STONE = [
    'M32 13.2L48.4 23.4L32 33.6L15.6 23.4Z',
    'M15.6 23.4V41L32 51.2L32 33.6',
    'M48.4 23.4V41L32 51.2',
].join('');

// 梁柱：额枋、托板、柱身、柱础、台座 + 凹槽
const COLUMN_BODY = [
    'M19.2 15.2H44.8V19H19.2Z',
    'M22 19H42L39.4 23H24.6Z',
    'M24.6 23V39.4H39.4V23',
    'M24.6 39.4H39.4L42.4 43.2H21.6Z',
    'M19.4 43.2H44.6V47.2H19.4Z',
].join('');
const COLUMN_FLUTES = 'M28.6 25.4V37M32 25.4V37M35.4 25.4V37';

// 殿堂：山花、额枋、四根独立立柱、基座、台阶
const TEMPLE_BODY = [
    'M32 9.4L47.2 21.6H16.8Z',
    'M17.8 21.6H46.2V25H17.8Z',
    'M20.6 25h3.8v14.8h-3.8Z',
    'M26.9 25h3.8v14.8h-3.8Z',
    'M33.2 25h3.8v14.8h-3.8Z',
    'M39.5 25h3.8v14.8h-3.8Z',
    'M18.8 39.8H45.2V42.8H18.8Z',
    'M16 42.8H48V46.4H16Z',
].join('');
const TEMPLE_PILLARS = '';

/* ── 插件：齿轮 ───────────────────────────────────────────── */
const GEAR_ONE = gear(32, 32, 11.8, 15.6, 8) + 'M37 32a5 5 0 1 0 -10 0a5 5 0 1 0 10 0Z';
// 两轮啮合：中心距 = 两轮节圆半径之和（8.7 + 8.7 ≈ 17.4）
const GEAR_TWO = gear(24.6, 25.2, 7  , 9.4, 7, 0.2)
    + 'M27.2 25.2a2.6 2.6 0 1 0 -5.2 0a2.6 2.6 0 1 0 5.2 0Z'
    + gear(40.6, 36.9, 7, 9.4, 7, Math.PI / 7)
    + 'M43.2 36.9a2.6 2.6 0 1 0 -5.2 0a2.6 2.6 0 1 0 5.2 0Z';
// 高阶：十齿大轮 + 轮缘内两条同心细圆，读作「持续运转」的飞轮
const GEAR_THREE = gear(32, 32, 12.8, 16.8, 10)
    + 'M37.6 32a5.6 5.6 0 1 0 -11.2 0a5.6 5.6 0 1 0 11.2 0Z';
// 高阶「运转」：轮缘内两道同心细弧，取飞轮持续旋转之意
const GEAR_THREE_RINGS = 'M32 23.4a8.6 8.6 0 1 0 .01 0Z'
    + 'M32 19.6a12.4 12.4 0 1 0 .01 0Z';

interface Parts {
    body: string;
    /** 仅高阶出现的点缀纹样（如「生花」的绽放笔意） */
    flourish?: string;
    /** 次级线（飞白/凹槽/柱线），以浅色描边呈现 */
    detail?: string;
    /** 实心点缀 */
    solid?: string;
    /** 同形内缩回响线，用于「进阶」 */
    echo?: boolean;
}

function parts(kind: BadgeKind, level: number): Parts {
    if (kind === 'solution') {
        const base = `${NIB_BODY}${NIB_SLIT}`;
        if (level === 1) return { body: base, solid: NIB_HOLE };
        if (level === 2) return { body: base, solid: NIB_HOLE, echo: true };
        return { body: base, solid: NIB_HOLE, echo: true, flourish: NIB_BLOOM };
    }
    if (kind === 'problem') {
        // 三阶靠「物象」区分：方块 → 立柱 → 殿庙，不再叠回响线，避免出现重影拱
        if (level === 1) return { body: STONE };
        if (level === 2) return { body: COLUMN_BODY, detail: COLUMN_FLUTES };
        return { body: TEMPLE_BODY, detail: TEMPLE_PILLARS };
    }
    if (level === 1) return { body: GEAR_ONE };
    if (level === 2) return { body: GEAR_TWO };
    return { body: GEAR_THREE, detail: GEAR_THREE_RINGS };
}

/**
 * 徽记：初阶单环，进阶双环 + 内缩回响线，高阶双环 + 十二刻度。
 */
export function renderEmblem(kind: BadgeKind, level: number): string {
    const p = parts(kind, level);
    const rings: string[] = [];
    if (level <= 1) {
        rings.push('<circle cx="32" cy="32" r="25.8"/>');
    } else {
        rings.push('<circle cx="32" cy="32" r="26.8"/>');
        rings.push('<circle cx="32" cy="32" r="23.6"/>');
    }
    if (level >= 3) {
        let ticks = '';
        for (let i = 0; i < 12; i++) {
            const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
            ticks += `<path d="M${f(32 + Math.cos(a) * 27.8)} ${f(32 + Math.sin(a) * 27.8)}`
                + `L${f(32 + Math.cos(a) * 29.8)} ${f(32 + Math.sin(a) * 29.8)}"/>`;
        }
        rings.push(ticks);
    }
    // 进阶/高阶：把主体内缩 12% 再做一次浅描，形成「双重轮廓」的厚重感
    const echo = p.echo
        ? `<path class="emblem__echo" transform="translate(32 31.4) scale(.86) translate(-32 -31.4)" d="${p.body}"/>`
        : '';
    return `<svg class="emblem emblem--l${level}" viewBox="0 0 64 64" aria-hidden="true">`
        + `<g class="emblem__ring">${rings.join('')}</g>`
        + `<path class="emblem__body" d="${p.body}"/>`
        + echo
        + (p.flourish ? `<path class="emblem__bloom" d="${p.flourish}"/>` : '')
        + (p.detail ? `<path class="emblem__sparse" d="${p.detail}"/>` : '')
        + (p.solid ? `<path class="emblem__solid" d="${p.solid}"/>` : '')
        + '</svg>';
}
