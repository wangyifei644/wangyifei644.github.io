(() => {
    'use strict';

    // Anyone with the link can read the letters. Only put this data in the fragment.
    const prefix = 'v1_';
    const invalidLink = () => new Error('愿望链接不完整或格式有误，请让对方重新复制完整链接。');

    function checkText(value, limit, optional = false) {
        if (typeof value !== 'string' || (!optional && !value.trim()) ||
            value.length > limit * 2 || Array.from(value).length > limit ||
            /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\ud800-\udfff]/u.test(value)) {
            throw new Error(optional ? '昵称最多 12 个字。' : '每个愿望请写 1 至 48 个字。');
        }
        return value;
    }

    function encode(letters) {
        if (!Array.isArray(letters) || letters.length < 1 || letters.length > 2) {
            throw new Error('请放入一封或两封信。');
        }
        const rows = Array.from(letters, letter => {
            if (!letter || !Array.isArray(letter.wishes) || letter.wishes.length !== 3) {
                throw new Error('每封信需要三个愿望。');
            }
            return [checkText(letter.name, 12, true), ...Array.from(letter.wishes, w => checkText(w, 48))];
        });
        const bytes = new TextEncoder().encode(JSON.stringify(rows));
        return prefix + btoa(String.fromCharCode(...bytes))
            .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    }

    function decode(fragment) {
        if (typeof fragment !== 'string' || fragment.length > 1800) throw invalidLink();
        const token = fragment.replace(/^#/, '');
        if (!token.startsWith(prefix) || /[^A-Za-z0-9_-]/.test(token)) throw invalidLink();
        try {
            const raw = atob(token.slice(prefix.length).replace(/-/g, '+').replace(/_/g, '/'));
            const bytes = Uint8Array.from(raw, ch => ch.charCodeAt(0));
            const rows = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
            const letters = rows.map(([name, ...wishes]) => ({ name, wishes }));
            // Reject truncated data, invalid fields and noncanonical base64 endings.
            if (encode(letters) !== token) throw invalidLink();
            return letters;
        } catch {
            throw invalidLink();
        }
    }

    window.Letters = { encode, decode };
})();
