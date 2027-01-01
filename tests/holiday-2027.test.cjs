const assert = require("node:assert/strict");
const { test } = require("node:test");
const { HolidayUtil } = require("lunar-typescript");

// 国办发明电〔2026〕10号, 2026-11-05:
// https://www.gov.cn/zhengce/content/202611/content_7085101.htm
const holidays = [
    "01-01", "01-02", "01-03",
    "02-05", "02-06", "02-07", "02-08", "02-09", "02-10", "02-11", "02-12", "02-13",
    "04-03", "04-04", "04-05",
    "05-01", "05-02", "05-03", "05-04", "05-05",
    "06-09", "09-15",
    "10-01", "10-02", "10-03", "10-04", "10-05", "10-06", "10-07",
];
const makeUpWorkdays = ["01-31", "02-14", "05-08", "09-26", "10-09"];

test("2027 legal holiday and make-up workday marks match the official schedule", () => {
    // Mirror the exact numeric lookup and classification used in MonthView.tsx.
    const expected = new Map([
        ...holidays.map(day => [day, false]),
        ...makeUpWorkdays.map(day => [day, true]),
    ]);
    assert.equal(expected.size, 34);
    let rest = 0, work = 0, unmarked = 0;
    for (let date = new Date(Date.UTC(2027, 0, 1)); date.getUTCFullYear() === 2027;
        date.setUTCDate(date.getUTCDate() + 1)) {
        const day = date.toISOString().slice(5, 10);
        const holiday = HolidayUtil.getHoliday(2027, date.getUTCMonth() + 1, date.getUTCDate());
        if (!expected.has(day)) {
            assert.equal(holiday, null, `Unexpected mark on 2027-${day}`);
            unmarked++;
        } else {
            assert.notEqual(holiday, null, `Missing mark on 2027-${day}`);
            assert.equal(holiday.isWork(), expected.get(day), `Wrong mark on 2027-${day}`);
            holiday.isWork() ? work++ : rest++;
        }
    }
    assert.deepEqual([rest, work, unmarked], [29, 5, 331]);
});

test("2026 holiday and workday marks remain available", () => {
    assert.equal(HolidayUtil.getHoliday(2026, 1, 1).isWork(), false);
    assert.equal(HolidayUtil.getHoliday(2026, 1, 4).isWork(), true);
    assert.equal(HolidayUtil.getHoliday(2026, 1, 5), null);
});
