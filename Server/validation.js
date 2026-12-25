// The rules for the two public forms.
// docs/app/validation.js is an exact copy for the browser, and a test compares them.
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.NexisaValidation = factory();
})(typeof self !== 'undefined' ? self : this, function () {
    const DOMAINS = ['AI/ML', 'Backend Developer', 'App Developer'];
    const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

    // Anything that is not text (a MongoDB query object, for example) counts as empty.
    const text = (value) => (typeof value === 'string' ? value.trim() : '');

    function check(body, fields) {
        const values = {};
        const errors = {};
        for (const [name, { max, test, message }] of Object.entries(fields)) {
            const value = text(body && body[name]);
            if (!value) errors[name] = 'This field is required.';
            else if (value.length > max) errors[name] = `Use at most ${max} characters.`;
            else if (test && !test(value)) errors[name] = message;
            values[name] = value;
        }
        if (values.email) values.email = values.email.toLowerCase();
        return { values, errors, ok: Object.keys(errors).length === 0 };
    }

    const isWebLink = (value) => {
        try {
            return ['http:', 'https:'].includes(new URL(value).protocol);
        } catch {
            return false;
        }
    };

    const isYear = (value) => {
        const latest = new Date().getFullYear() + 10;
        return /^\d{4}$/.test(value) && Number(value) >= 1950 && Number(value) <= latest;
    };

    const email = { max: 254, test: (v) => EMAIL.test(v), message: 'Enter a valid email address.' };

    const checkContact = (body) =>
        check(body, {
            fullName: { max: 100 },
            email,
            subject: { max: 200 },
            message: { max: 5000 },
        });

    const checkRegister = (body) =>
        check(body, {
            fullName: { max: 100 },
            email,
            department: { max: 100 },
            yop: { max: 4, test: isYear, message: 'Enter the year as four digits, such as 2026.' },
            domain: { max: 50, test: (v) => DOMAINS.includes(v), message: 'Choose one of the listed domains.' },
            driveLink: { max: 500, test: isWebLink, message: 'Enter a full link that starts with https://' },
        });

    return { DOMAINS, checkContact, checkRegister };
});
