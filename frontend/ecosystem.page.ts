import './ecosystem.css';

type Shape =
    | 'seed'
    | 'dual'
    | 'ring'
    | 'wave'
    | 'gather'
    | 'spiral'
    | 'helix'
    | 'dna'
    | 'orbit'
    | 'ray'
    | 'lattice'
    | 'bloom'
    | 'drift'
    | 'column'
    | 'ripple';

interface Chapter {
    kicker: string;
    title: string;
    description: string;
    label: string;
    shape: Shape;
    /** 该章把整屏压深色（配色反转），与运动形态互相独立 */
    dark?: boolean;
}

const chapters: Chapter[] = [
    { kicker: '生态共建', title: '从一个人开始，成为一群人的回声。', description: '社区不是一个地址，而是每个人留下的一点光。', label: '起点', shape: 'seed' },
    { kicker: '01 / 相遇', title: '先看见彼此，再一起向前。', description: '每一次相遇，都让网络多一条温柔的边。', label: '相遇', shape: 'dual' },
    { kicker: '02 / 开放', title: '把门打开，知识才会流动。', description: '开放不是终点，是邀请更多人参与的姿态。', label: '开放', shape: 'ring' },
    { kicker: '03 / 信任', title: '信任让松散的点，拥有共同的方向。', description: '我们把时间交给彼此，也把答案交给未来。', label: '信任', shape: 'orbit', dark: true },
    { kicker: '04 / 贡献', title: '一小步，也能改变整个圆的轨迹。', description: '代码、想法、鼓励和耐心，都是贡献。', label: '贡献', shape: 'wave' },
    { kicker: '05 / 学习', title: '问题是入口，好奇心是路。', description: '允许自己不会，也允许别人慢慢学会。', label: '学习', shape: 'gather' },
    { kicker: '06 / 分享', title: '让经验离开抽屉，去到需要它的人手中。', description: '分享不是减少，而是让价值开始复利。', label: '分享', shape: 'spiral' },
    { kicker: '07 / 协作', title: '不同的方向，也可以组成一条路。', description: '协作不是一致，而是互相补全。', label: '协作', shape: 'dna' },
    { kicker: '08 / 安全', title: '好的社区，让每个人都能放心发言。', description: '边界、尊重和清晰的规则，保护创造力。', label: '安全', shape: 'ripple', dark: true },
    { kicker: '09 / 连接', title: '一个节点离开，网络仍然继续生长。', description: '连接让陌生人成为同行者。', label: '连接', shape: 'ray' },
    { kicker: '10 / 反馈', title: '听见回声，才知道下一步往哪里走。', description: '具体的反馈，是送给作品最好的礼物。', label: '反馈', shape: 'lattice' },
    { kicker: '11 / 创造', title: '把想象做出来，世界就多一种可能。', description: '从草稿到作品，中间只差一次开始。', label: '创造', shape: 'bloom' },
    { kicker: '12 / 共同体', title: '我们不是围观者，我们就是这片生态。', description: '每个人都在塑造这里的气候。', label: '共同体', shape: 'column' },
    { kicker: '13 / 坦诚', title: '说清楚，事情就有了被解决的可能。', description: '坦诚让复杂变得可讨论。', label: '坦诚', shape: 'drift' },
    { kicker: '14 / 长期', title: '慢一点没有关系，重要的是持续。', description: '真正的建设，发生在无人催促的日子里。', label: '长期', shape: 'spiral', dark: true },
    { kicker: '15 / 温度', title: '效率之外，我们仍然在乎感受。', description: '一个有温度的工具，才值得被长期使用。', label: '温度', shape: 'bloom' },
    { kicker: '16 / 远方', title: '社区的边界，应该比地图更远。', description: '让好的想法跨过语言、距离和时区。', label: '远方', shape: 'gather' },
    { kicker: '17 / 回到自己', title: '你带来的那一部分，无法被替代。', description: '保留差异，生态才不会失去颜色。', label: '自我', shape: 'orbit' },
    { kicker: '18 / 下一位', title: '把位置留出来，下一位建设者正在到来。', description: '真正的开放，包含被后来者改变。', label: '下一位', shape: 'lattice' },
    { kicker: '19 / 此刻', title: '现在，就加入这场共同建造。', description: '从一句话、一个问题或一行代码开始。', label: '此刻', shape: 'helix' },
    { kicker: '20 / 一起', title: '我们一起，让网络变成家。', description: '欢迎来到这片仍在生长的生态。', label: '一起', shape: 'drift', dark: true },
    { kicker: '21 / 继续', title: '下一页，由我们共同写下。', description: '向下滚动，或转身把光交给另一个人。', label: '继续', shape: 'wave' },
];

const canvas = document.getElementById('eco-canvas') as HTMLCanvasElement;
const stage = document.getElementById('eco-stage') as HTMLElement;
const shell = document.getElementById('ecosystem-home') as HTMLElement;
const title = document.getElementById('eco-title') as HTMLElement;
const description = document.getElementById('eco-description') as HTMLElement;
const kicker = document.getElementById('eco-kicker') as HTMLElement;
const label = document.getElementById('eco-orbit-label') as HTMLElement;
const counter = document.getElementById('eco-counter') as HTMLElement;
const dots = document.getElementById('eco-dots') as HTMLElement;
const context = canvas ? canvas.getContext('2d') : null;

if (canvas && stage && shell && context) {
    // 720 可同时容纳 lattice(30x24) 与 column(60x12) 的完整网格
    const COUNT = 720;
    const particles = Array.from({ length: COUNT }, (_, index) => ({
        angle: Math.random() * Math.PI * 2,
        radius: Math.random(),
        size: Math.random() * 1.8 + .35,
        seed: index * 17.31,
        // 以下三项是「去循环感」的关键：每颗粒子独立转速、闪烁相位与景深
        speed: .55 + Math.random() * 1.1,
        twinkle: Math.random() * Math.PI * 2,
        depth: .35 + Math.random() * .65,
        glow: 1,
        x: 0,
        y: 0,
    }));
    let current = 0;
    let target = 0;
    let width = 0;
    let height = 0;
    let pointerX = .5;
    let pointerY = .5;
    let lastWheel = 0;

    const resize = () => {
        const rect = shell.getBoundingClientRect();
        width = rect.width;
        height = rect.height;
        const ratio = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = width * ratio;
        canvas.height = height * ratio;
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
        context.setTransform(ratio, 0, 0, ratio, 0, 0);
        for (const particle of particles) {
            particle.x = width * .72 + (Math.random() - .5) * width * .3;
            particle.y = height * .5 + (Math.random() - .5) * height * .3;
        }
    };

    const drawTarget = (particle: typeof particles[number], index: number, t: number) => {
        const chapter = chapters[Math.round(target) % chapters.length];
        const cx = width * (.72 + (pointerX - .5) * .05);
        const cy = height * (.52 + (pointerY - .5) * .05);
        const scale = Math.min(width, height) * .34;
        const shape = chapter.shape;
        // 每颗粒子转速独立、方向随机，整片不会再同步旋转
        const spin = t * particle.speed * (index % 2 ? 1 : -1);
        // glow 只在 DNA 形态里被覆写，这里每帧复位，避免跨形态残留
        particle.glow = 1;
        let x = cx;
        let y = cy;
        const ring = (radius: number, offset = 0) => {
            const a = particle.angle + spin + offset;
            return [cx + Math.cos(a) * scale * radius, cy + Math.sin(a) * scale * radius] as const;
        };
        if (shape === 'seed') {
            const p = ring(Math.pow(particle.radius, .45)); x = p[0]; y = p[1];
        } else if (shape === 'dual') {
            const side = index % 2 ? 1 : -1;
            x = cx + side * scale * .5 + Math.cos(particle.angle + t * particle.speed) * scale * .18 * particle.radius;
            y = cy + Math.sin(particle.angle + t * particle.speed) * scale * .3 * particle.radius;
        } else if (shape === 'ring') {
            const p = ring(.72 + Math.sin(particle.seed) * .04); x = p[0]; y = p[1];
        } else if (shape === 'wave') {
            x = cx - scale + particle.radius * scale * 2;
            y = cy + Math.sin(particle.radius * 12 + particle.angle + t * 4) * scale * .28;
        } else if (shape === 'gather') {
            x = cx + (particle.radius - .5) * scale * .7;
            y = cy + (particle.radius - .5) * scale * .7;
        } else if (shape === 'spiral') {
            // 三臂旋臂：角度由半径累积，点自然落在螺旋臂上
            const arm = (index % 3) * (Math.PI * 2 / 3);
            const rr = .08 + particle.radius * .86;
            const a = rr * 5.4 + t * (.7 + particle.speed * .5) + arm;
            x = cx + Math.cos(a) * scale * rr;
            y = cy + Math.sin(a) * scale * rr;
        } else if (shape === 'dna') {
            // DNA 双螺旋：两条主链绕同一竖轴缠绕（相位差 π，投影成正弦），
            // 中间每层用粒子连成碱基对「横档」。相位只由高度 u 与时间决定，
            // 刻意不掺入 per-particle speed —— 否则两条链会各自漂移、结构散架。
            const turns = 3.2;
            const amp = scale * .34;
            const span = scale * .82;
            const rungLevels = 24;
            // 2/3 粒子走主链（u 连续 → 正弦平滑），1/3 走横档（u 离散 → 碱基对成排）
            const isRung = index % 3 === 2;
            if (isRung) {
                const group = Math.floor(index / 3);
                const level = group % rungLevels;
                // 每层只落 5 个点，留出明显间隙，读作「横档」而非实心面
                const across = (Math.floor(group / rungLevels) % 5) / 4;
                const u = level / (rungLevels - 1);
                const phase = u * turns * Math.PI * 2 - t * .5;
                x = cx + Math.cos(phase) * amp * (1 - across * 2);
                y = cy + (u * 2 - 1) * span + (level % 2 ? .5 : -.5) * scale * .008;
                // 横档压暗压细，主链在视觉上占主导
                particle.glow = (.70 + (Math.sin(phase) * .5 + .5) * .5) * .72;
            } else {
                const u = particle.radius;
                const phase = u * turns * Math.PI * 2 - t * .5;
                // 两条主链按 index 奇偶交替，相位相差 π，投影成两条交叉正弦
                const lane = index % 2 ? Math.PI : 0;
                x = cx + Math.cos(phase + lane) * amp;
                y = cy + (u * 2 - 1) * span;
                // 轴前（sin 为正）更亮更大，轴后更暗更小，形成真实的纵深旋转感
                particle.glow = .78 + (Math.sin(phase) * .5 + .5) * .46;
            }
        } else if (shape === 'helix') {
            // 双螺旋：两条相反相位的正弦绸带各自错动
            const lane = index % 2 ? 1 : -1;
            const rr = particle.radius * 2 - 1;
            x = cx + lane * scale * .13 + Math.cos(rr * 2.6 + t * particle.speed) * scale * .34;
            y = cy + rr * scale * .72;
        } else if (shape === 'orbit') {
            // 椭圆轨道群：每颗粒子有独立偏心率与轨道倾角
            const ecc = .34 + (particle.seed % 1) * .5;
            const tilt = (particle.angle - Math.PI) * .6;
            const a = particle.angle + t * (.45 + particle.speed * .6);
            const ex = Math.cos(a) * scale * .86;
            const ey = Math.sin(a) * scale * .86 * ecc;
            const ct = Math.cos(tilt);
            const st = Math.sin(tilt);
            x = cx + ex * ct - ey * st;
            y = cy + ex * st + ey * ct;
        } else if (shape === 'ray') {
            // 放射光束：72 条细线，各自长度独立呼吸
            const spokes = 72;
            const spoke = index % spokes;
            const base = (spoke / spokes) * Math.PI * 2;
            const pulse = .4 + Math.abs(Math.sin(t * (1.4 + particle.speed) + spoke * .42)) * .52;
            const rr = particle.radius * pulse;
            const wobble = (particle.angle - Math.PI) * .012;
            x = cx + Math.cos(base + wobble) * scale * rr;
            y = cy + Math.sin(base + wobble) * scale * rr;
        } else if (shape === 'lattice') {
            // 砖砌晶格：行列定位，整体按行列相位呼吸
            const cols = 30;
            const rows = 24;
            const col = index % cols;
            const row = Math.floor(index / cols) % rows;
            const gx = (col / (cols - 1) - .5) * 2 + (row % 2 ? .5 / (cols - 1) : 0);
            const gy = (row / (rows - 1) - .5) * 2;
            const breathe = 1 + Math.sin(t * 1.5 + (col + row) * .12) * .07;
            x = cx + gx * scale * .74 * breathe;
            y = cy + gy * scale * .74 * breathe;
        } else if (shape === 'bloom') {
            // 玫瑰线：半径被三倍余弦调制，缓慢自转，呈六瓣花形
            const a = particle.angle + t * (.3 + particle.speed * .2);
            const rr = (.3 + Math.abs(Math.cos(a * 3)) * .62) * (.55 + particle.radius * .45);
            x = cx + Math.cos(a) * scale * rr;
            y = cy + Math.sin(a) * scale * rr;
        } else if (shape === 'drift') {
            // 尘流：横向带状的浮尘，只轻微漂浮，不做整体绕行
            const sway = Math.sin(t * .6 + particle.seed * 1.7);
            x = cx + (particle.radius - .5) * scale * 2.3 + sway * scale * .24;
            y = cy + (particle.angle - Math.PI) * scale * .26 + Math.cos(t * .45 + particle.seed * 2.1) * scale * .3;
        } else if (shape === 'column') {
            // 立柱森林：60 列粒子垂直堆叠，各列高度独立起伏
            const cols = 60;
            const rows = 12;
            const col = index % cols;
            const row = Math.floor(index / cols) % rows;
            const level = row / (rows - 1);
            const gx = (col / (cols - 1) - .5) * 2;
            const h = .22 + Math.abs(Math.sin(t * (1.1 + particle.speed * .3) + col * .34)) * .8;
            x = cx + gx * scale * .95 + Math.sin(t * .6 + row) * scale * .012;
            y = cy + scale * .72 - level * h * scale * 1.44;
        } else {
            // ripple：同心涟漪，半径按正弦呼吸，相位由半径决定
            const rr = .34 + particle.radius * .62 + Math.sin(t * 2 - particle.radius * 8.5) * .11;
            const a = particle.angle + t * (.22 + particle.speed * .18);
            x = cx + Math.cos(a) * scale * rr;
            y = cy + Math.sin(a) * scale * rr;
        }
        return [x, y] as const;
    };

    // canvas 配色全部来自 CSS 变量，随 .theme--dark / .eco-invert 自动切换
    let veil = 'rgba(242,238,229,.25)';
    let veilInvert = 'rgba(32,33,31,.82)';
    let dot = '32,33,31';
    let dotInvert = '242,238,229';
    const readPalette = () => {
        const style = getComputedStyle(shell);
        veil = style.getPropertyValue('--eco-veil').trim() || veil;
        veilInvert = style.getPropertyValue('--eco-veil-invert').trim() || veilInvert;
        dot = style.getPropertyValue('--eco-dot-rgb').trim() || dot;
        dotInvert = style.getPropertyValue('--eco-dot-invert-rgb').trim() || dotInvert;
    };

    const paint = () => {
        current += (target - current) * .075;
        const chapter = chapters[Math.round(target) % chapters.length];
        // 章节切换时整体亮度轻微下压，转场更像呼吸而不是切页
        const fade = 1 - Math.min(1, Math.abs(target - current)) * .3;
        const now = performance.now();
        const t = now * .00035;
        const shimmer = now * .0011;
        context.clearRect(0, 0, width, height);
        const invert = !!chapter.dark;
        context.fillStyle = invert ? veilInvert : veil;
        context.fillRect(0, 0, width, height);
        for (let index = 0; index < particles.length; index++) {
            const particle = particles[index];
            const point = drawTarget(particle, index, t);
            particle.x += (point[0] - particle.x) * .08;
            particle.y += (point[1] - particle.y) * .08;
            // 闪烁：每颗粒子相位与频率都不同，明暗有先后，不会齐亮齐灭
            const tw = .5 + .5 * Math.sin(particle.twinkle + shimmer * (.9 + particle.speed * 1.6));
            const alpha = (.14 + particle.radius * .6) * (.45 + tw * 1.05) * fade * particle.glow;
            const size = particle.size * (.82 + tw * .38) * (.86 + particle.depth * .3) * particle.glow;
            context.fillStyle = `rgba(${invert ? dotInvert : dot},${alpha})`;
            context.beginPath();
            context.arc(particle.x, particle.y, size, 0, Math.PI * 2);
            context.fill();
        }
        requestAnimationFrame(paint);
    };

    const updateText = () => {
        const chapter = chapters[target];
        kicker.textContent = chapter.kicker;
        title.textContent = chapter.title;
        description.textContent = chapter.description;
        label.textContent = `${String(target + 1).padStart(2, '0')} / ${chapter.label}`;
        counter.textContent = `${String(target + 1).padStart(2, '0')} / ${String(chapters.length).padStart(2, '0')}`;
        [...dots.children].forEach((dotButton, index) => dotButton.classList.toggle('active', index === target));
        shell.classList.toggle('eco-invert', !!chapter.dark);
        readPalette();
    };

    const go = (index: number) => {
        target = Math.max(0, Math.min(chapters.length - 1, index));
        updateText();
    };

    chapters.forEach((_, index) => {
        const dotButton = document.createElement('button');
        dotButton.className = 'eco-dot';
        dotButton.type = 'button';
        dotButton.title = `第 ${index + 1} 章`;
        dotButton.onclick = () => go(index);
        dots.appendChild(dotButton);
    });
    updateText();
    resize();
    paint();

    const onWheel = (event: WheelEvent) => {
        event.preventDefault();
        const now = Date.now();
        if (now - lastWheel < 520) return;
        lastWheel = now;
        go(target + (event.deltaY > 0 ? 1 : -1));
    };
    stage.addEventListener('wheel', onWheel, { passive: false });
    stage.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowDown' || event.key === 'PageDown' || event.key === ' ') go(target + 1);
        if (event.key === 'ArrowUp' || event.key === 'PageUp') go(target - 1);
    });
    stage.addEventListener('pointermove', (event) => {
        pointerX = event.clientX / width;
        pointerY = event.clientY / height;
        shell.style.setProperty('--copy-shift', `${(pointerY - .5) * -10}px`);
    });
    window.addEventListener('resize', resize);
    readPalette();

    // OJ 切换明暗主题时会改写 <html class="theme--dark|light">，跟随重取配色
    new MutationObserver(readPalette).observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['class'],
    });
}
