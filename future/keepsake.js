// Render at a fixed print width, sizing the sheet to fit both letters.
window.makeKeepsake = function makeKeepsake(letters) {
    const paper = document.createElement("canvas");
    const pen = paper.getContext("2d");
    const serif = '"Songti SC", STSong, SimSun, "Noto Serif CJK SC", serif';
    const body = '40px "PingFang SC", "Microsoft YaHei", sans-serif';
    const ink = "#562b3b", rose = "#bc405b", pink = "#eca1a5";
    const segmenter = typeof Intl !== "undefined" && Intl.Segmenter
        ? new Intl.Segmenter("zh", { granularity: "grapheme" }) : null;

    // Keep emoji clusters together and avoid starting a line with punctuation.
    function wrap(value) {
        const text = value.trim().replace(/\s+/g, " ");
        const chars = segmenter
            ? Array.from(segmenter.segment(text), part => part.segment)
            : Array.from(text);
        const lines = [];
        let line = "";
        for (const ch of chars) {
            const limit = /[，。？！、；：”）》】,.!?]/.test(ch) ? 740 : 710;
            if (line && pen.measureText(line + ch).width > limit) {
                const tail = line.match(/[a-z0-9]+$|[（“《【]$/i);
                if (tail && tail.index && (/[a-z0-9]/i.test(ch) || /[（“《【]/.test(tail[0]))) {
                    lines.push(line.slice(0, tail.index));
                    line = tail[0];
                } else {
                    lines.push(line);
                    line = "";
                }
            }
            if (line || ch !== " ") line += ch;
        }
        if (line) lines.push(line);
        return lines;
    }

    paper.width = 960;
    pen.font = body;
    let y = 354;
    const leading = 60;
    const sections = letters.map((letter, index) => {
        const name = letter.name.trim() || ["第一封信", "第二封信"][index];
        const top = y;
        y += 85;
        const wishes = letter.wishes.map(value => {
            const start = y;
            const lines = wrap(value);
            y += lines.length * leading + 20;
            return { start, lines };
        });
        y += 40;
        return { name, top, wishes };
    });
    const footer = y - 8;
    paper.height = footer + 198;

    const wash = pen.createLinearGradient(0, 0, 0, paper.height);
    wash.addColorStop(0, "#ffe2df");
    wash.addColorStop(0.23, "#fff9ef");
    wash.addColorStop(0.77, "#fff9ef");
    wash.addColorStop(1, "#ffe7e0");
    pen.fillStyle = wash;
    pen.fillRect(0, 0, paper.width, paper.height);
    pen.textBaseline = "middle";
    pen.lineJoin = pen.lineCap = "round";

    function label(text, x, y, font, color, centered = false, maxWidth = 800) {
        pen.fillStyle = color;
        pen.font = font;
        pen.textAlign = centered ? "center" : "left";
        pen.fillText(text, x, y, maxWidth);
    }

    function line(x, end, y) {
        pen.beginPath();
        pen.moveTo(x, y);
        pen.lineTo(end, y);
        pen.strokeStyle = pink;
        pen.lineWidth = 2;
        pen.stroke();
    }

    function ornament(path, x, y, scale, color) {
        pen.save();
        pen.translate(x, y);
        pen.scale(scale, scale);
        pen.fillStyle = color;
        pen.fill(new Path2D(path));
        pen.restore();
    }

    const star = "M0 -20 Q2 -2 15 0 Q2 2 0 20 Q-2 2 -15 0 Q-2 -2 0 -20Z";
    const heart = "M0 15 C-6 6 -23 -3 -15 -13 Q-8 -20 0 -8 C8 -26 32 -12 0 15Z";
    const bottom = paper.height - 32;
    pen.strokeStyle = pink;
    pen.lineWidth = 2;
    pen.strokeRect(32, 32, 896, bottom - 32);
    [32, 928].forEach(x => [32, bottom].forEach(y => ornament(star, x, y, 1, rose)));

    label("2 0 2 7", 480, 109, "italic 43px Georgia, serif", rose, true);
    line(265, 365, 109);
    line(595, 695, 109);
    ornament(star, 365, 109, 0.7, rose);
    ornament(star, 595, 109, 0.7, rose);
    label("交换未来", 480, 212, "bold 100px " + serif, ink, true);
    ornament(star, 216, 203, 1.4, "#e39b51");
    ornament(star, 188, 235, 0.6, rose);
    ornament(star, 745, 230, 1, "#e39b51");
    ornament(star, 772, 201, 0.65, rose);

    sections.forEach(({ name, top, wishes }) => {
        ornament(heart, 109, top, 1.18, rose);
        label(name, 152, top, "bold 48px " + serif, rose, false, 650);
        pen.setLineDash([6, 10]);
        line(184 + Math.min(650, pen.measureText(name).width), 868, top);
        pen.setLineDash([]);
        wishes.forEach(({ start, lines }, index) => {
            label("0" + (index + 1), 90, start, "italic 34px Georgia, serif", rose);
            lines.forEach((text, row) => label(text, 162, start + row * leading, body, ink, false, 740));
        });
    });

    pen.save();
    pen.translate(480, footer);
    pen.rotate(-0.12);
    pen.lineWidth = 3;
    pen.fillStyle = "#fffaf0";
    pen.fillRect(-49, -31, 98, 62);
    pen.strokeStyle = rose;
    pen.strokeRect(-49, -31, 98, 62);
    pen.stroke(new Path2D("M-48 30 L-10 0 M48 30 L10 0 M-48 -30 L0 7 L48 -30"));
    ornament(heart, 0, 4, 0.88, rose);
    pen.restore();
    ornament(star, 397, footer - 8, 0.72, "#de9151");
    ornament(star, 562, footer + 8, 0.9, "#de9151");
    label("下次跨年，再一起翻开这一页。", 480, footer + 93, "36px " + serif, ink, true);
    return paper.toDataURL("image/png");
};
