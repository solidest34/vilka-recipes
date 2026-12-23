const assert = require("node:assert/strict");
const { search, resolve, dishes } = require("./recipes");
assert.equal(resolve("Томаты"), "Помидоры");
assert.equal(search(" ПЕННЕ ", "Италия", []).length, 1);
assert.equal(search("пенне", "Греция", []).length, 0);
assert.deepEqual(
  search("", "", ["Макароны", "Пармезан", "Сливочное масло"])[0].missing,
  [],
);
assert.deepEqual(search("фетучини", "", ["Макароны"])[0].missing, [
  "Сливочное масло",
  "Пармезан",
]);
for (const d of dishes) {
  assert.ok(require("fs").statSync("photos/" + d.id + ".jpg").size > 5000);
  assert.ok(
    search("", "", Object.keys(d.items)).some(
      (x) => x.id === d.id && !x.missing.length,
    ),
  );
}
console.log("OK", dishes.length);
