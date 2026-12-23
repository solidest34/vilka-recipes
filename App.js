import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Pressable,
  Image,
  ScrollView,
  TextInput,
  StatusBar,
  BackHandler,
  Platform,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import Icon from "@expo/vector-icons/Ionicons";
import Storage from "@react-native-async-storage/async-storage";
import { search, resolve, foods, norm, aliases, dishes } from "./recipes";
const pics = {
  16: require("./photos/16.jpg"),
  23: require("./photos/23.jpg"),
  85: require("./photos/85.jpg"),
  80: require("./photos/80.jpg"),
  33: require("./photos/33.jpg"),
  3: require("./photos/3.jpg"),
  22: require("./photos/22.jpg"),
  9: require("./photos/9.jpg"),
  31: require("./photos/31.jpg"),
  66: require("./photos/66.jpg"),
  29: require("./photos/29.jpg"),
  54: require("./photos/54.jpg"),
};
const ink = "#202e26",
  green = "#215840",
  orange = "#c64b24",
  paper = "#faf8f2",
  muted = "#616b63",
  mint = "#deecda";
const row = { flexDirection: "row", alignItems: "center", gap: 8 },
  spread = { ...row, justifyContent: "space-between" };
const title = {
    fontSize: 24,
    fontWeight: "800",
    letterSpacing: -0.7,
    color: ink,
  },
  small = { fontSize: 14, color: muted, lineHeight: 21 };
const circle = { backgroundColor: "white", padding: 10, borderRadius: 30 };
const toggle = (a, v) => (a.includes(v) ? a.filter((x) => x !== v) : [...a, v]);
function Button({ on, style, children, label }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={on}
      style={({ pressed }) => [style, pressed && { opacity: 0.68 }]}
    >
      {children}
    </Pressable>
  );
}
function Chip({ active, on, text }) {
  return (
    <Button
      on={on}
      style={{
        paddingHorizontal: 15,
        paddingVertical: 11,
        borderRadius: 30,
        backgroundColor: active ? green : "#efede5",
      }}
    >
      <Text style={{ fontWeight: "600", color: active ? "white" : ink }}>
        {text}
      </Text>
    </Button>
  );
}
const tabs = ["Рецепты", "Мои продукты", "Избранное"];
function Main() {
  const [tab, T] = useState(0),
    [dish, D] = useState(null),
    [country, C] = useState(""),
    [q, Q] = useState(""),
    [input, I] = useState(""),
    [have, H] = useState([]),
    [fav, F] = useState([]),
    [done, A] = useState([]),
    [ready, R] = useState(false),
    [error, E] = useState("");
  useEffect(() => {
    Storage.getItem("vilka1")
      .then((s) => {
        if (s) {
          const a = JSON.parse(s);
          F(a.fav);
          H(a.have);
        }
      })
      .catch(() => {})
      .finally(() => R(true));
  }, []);
  useEffect(() => {
    if (ready)
      Storage.setItem("vilka1", JSON.stringify({ fav, have })).catch(() => {});
  }, [ready, fav, have]);
  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      if (dish) {
        D(null);
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [dish]);
  const pantry = tab === 1;
  const list = search(q, country, pantry ? have : []).filter(
    (d) => tab !== 2 || fav.includes(d.id),
  );
  const options = foods.filter(
    (f) =>
      !have.includes(f) &&
      norm(f + " " + (aliases[f] || "")).includes(
        norm(input.split(/[,;\n]/).pop()),
      ),
  );
  function add(s) {
    const parts = s
      .split(/[,;\n]/)
      .map((x) => x.trim())
      .filter(Boolean);
    const unknown = parts.filter((x) => !resolve(x));
    H([...new Set([...have, ...parts.map(resolve).filter(Boolean)])]);
    I(unknown.join(", "));
    E(unknown.length ? "Не нашли в каталоге: " + unknown.join(", ") : "");
  }
  function heart(d) {
    return (
      <Button
        label={fav.includes(d.id) ? "Убрать из избранного" : "В избранное"}
        style={circle}
        on={() => F(toggle(fav, d.id))}
      >
        <Icon
          name={fav.includes(d.id) ? "heart" : "heart-outline"}
          color={fav.includes(d.id) ? orange : ink}
          size={22}
        />
      </Button>
    );
  }
  function field(value, set, placeholder, plus = false) {
    return (
      <View
        style={{
          ...row,
          backgroundColor: "white",
          paddingHorizontal: 14,
          borderRadius: 17,
          borderWidth: 1,
          borderColor: "#e6e3da",
        }}
      >
        <Icon
          name={plus ? "basket-outline" : "search"}
          size={21}
          color={muted}
        />
        <TextInput
          value={value}
          onChangeText={set}
          placeholder={placeholder}
          placeholderTextColor={muted}
          style={{ flex: 1, minWidth: 0, height: 52, fontSize: 16, color: ink }}
          onSubmitEditing={() => plus && add(input)}
          returnKeyType={plus ? "done" : "search"}
        />
        {(plus || !!value) && (
          <Button
            label={plus ? "Добавить" : "Очистить"}
            on={() => (plus ? add(input) : set(""))}
            style={{ padding: 5 }}
          >
            <Icon
              name={plus ? "add-circle" : "close"}
              size={26}
              color={green}
            />
          </Button>
        )}
      </View>
    );
  }
  function meta(d) {
    return (
      <View style={{ gap: 3 }}>
        <Text style={{ color: orange, fontWeight: "600", fontSize: 13 }}>
          {d.country}
        </Text>
        <View style={{ ...row, gap: 10, flexWrap: "wrap" }}>
          <View style={{ ...row, gap: 4 }}>
            <Icon name="time-outline" size={15} color={muted} />
            <Text style={{ fontSize: 13, color: muted }}>{d.time} мин</Text>
          </View>
          <View style={{ ...row, gap: 3 }}>
            <Icon name="flame-outline" size={15} color={orange} />
            <Text style={{ fontSize: 13, color: muted }}>≈{d.kcal} ккал</Text>
          </View>
        </View>
      </View>
    );
  }
  function open(d) {
    A([]);
    D(d);
  }
  const [shopping, showShopping] = useState(false);
  function card(d) {
    return (
      <View
        key={d.id}
        style={{
          backgroundColor: "white",
          borderRadius: 18,
          borderWidth: 1,
          borderColor: "#ebe9e1",
        }}
      >
        <Button
          on={() => open(d)}
          style={{ ...row, padding: 8, gap: 12, minHeight: 100 }}
        >
          <Image
            source={pics[d.id]}
            style={{ width: 84, height: 84, borderRadius: 13 }}
          />
          <View style={{ flex: 1, gap: 5 }}>
            <Text
              style={{
                ...title,
                fontSize: 17,
                lineHeight: 20,
                letterSpacing: -0.35,
                paddingRight: 32,
              }}
            >
              {d.name}
            </Text>
            {meta(d)}
          </View>
        </Button>
        <View style={{ position: "absolute", top: 3, right: 2 }}>
          {heart(d)}
        </View>
      </View>
    );
  }
  return (
    <SafeAreaView
      style={{
        flex: 1,
        backgroundColor: paper,
        width: "100%",
        maxWidth: 620,
        alignSelf: "center",
      }}
    >
      <StatusBar barStyle="dark-content" />
      {dish ? (
        <ScrollView key="detail" contentContainerStyle={{ paddingBottom: 40 }}>
          <Image
            source={pics[dish.id]}
            style={{ width: "100%", aspectRatio: 1.32 }}
          />
          <View
            style={{
              ...spread,
              position: "absolute",
              top: 18,
              left: 18,
              right: 18,
            }}
          >
            <Button label="Назад" style={circle} on={() => D(null)}>
              <Icon name="arrow-back" size={22} />
            </Button>
            {heart(dish)}
          </View>
          <View
            style={{
              padding: 21,
              gap: 16,
              backgroundColor: paper,
              marginTop: -22,
              borderRadius: 26,
            }}
          >
            {meta(dish)}
            <Text style={{ ...title, fontSize: 31 }}>{dish.name}</Text>
            <View style={spread}>
              <Text style={title}>Ингредиенты</Text>
              <Text style={small}>2 порции</Text>
            </View>
            <View
              style={{
                backgroundColor: "white",
                padding: 16,
                borderRadius: 20,
                gap: 14,
              }}
            >
              {Object.entries(dish.items).map(([k, v]) => (
                <View key={k} style={spread}>
                  <Text style={{ flex: 1, color: ink, fontSize: 16 }}>{k}</Text>
                  <Text style={small}>{v}</Text>
                </View>
              ))}
              <Text style={small}>
                На порцию примерно {dish.kcal} ккал. Соль и вода в список не
                включены.
              </Text>
            </View>
            <View style={spread}>
              <Text style={title}>Приготовление</Text>
              <Text style={small}>
                {done.length} из {dish.steps.length}
              </Text>
            </View>
            <View style={{ height: 6, borderRadius: 4, backgroundColor: mint }}>
              <View
                style={{
                  height: 6,
                  borderRadius: 4,
                  backgroundColor: green,
                  width: (100 * done.length) / dish.steps.length + "%",
                }}
              />
            </View>
            {dish.steps.map((s, i) => (
              <Button
                key={i}
                style={{
                  ...row,
                  alignItems: "flex-start",
                  padding: 15,
                  borderRadius: 18,
                  backgroundColor: done.includes(i) ? mint : "white",
                }}
                on={() => A(toggle(done, i))}
              >
                <Text
                  style={{
                    backgroundColor: green,
                    color: "white",
                    borderRadius: 16,
                    overflow: "hidden",
                    width: 32,
                    lineHeight: 32,
                    textAlign: "center",
                  }}
                >
                  {done.includes(i) ? "✓" : i + 1}
                </Text>
                <View style={{ flex: 1, gap: 5 }}>
                  <Text
                    style={{
                      fontSize: 17,
                      lineHeight: 22,
                      fontWeight: "700",
                      color: ink,
                    }}
                  >
                    {s[0]}
                  </Text>
                  <Text style={{ fontSize: 15, lineHeight: 23, color: ink }}>
                    {s[1]}
                  </Text>
                </View>
              </Button>
            ))}
            {done.length === dish.steps.length && (
              <Text style={{ ...title, color: green }}>
                Приятного аппетита!
              </Text>
            )}
          </View>
        </ScrollView>
      ) : (
        <>
          <ScrollView
            key={tab}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ padding: 18, gap: 14, paddingBottom: 36 }}
          >
            <View style={row}>
              <Icon name="restaurant" size={24} color={orange} />
              <Text style={{ ...title, color: green, fontSize: 23 }}>
                Вилка
              </Text>
            </View>
            <Text style={{ ...title, fontSize: 31 }}>
              {tab ? tabs[tab] : "Что приготовим?"}
            </Text>
            {pantry ? (
              <>
                <Text style={small}>
                  Введите продукты через запятую или выберите из списка. Нажмите
                  +, чтобы добавить.
                </Text>
                {field(
                  input,
                  (s) => {
                    I(s);
                    E("");
                  },
                  "Например, курица, чеснок",
                  true,
                )}
                {!!error && <Text style={{ color: orange }}>{error}</Text>}
                {!!have.length && (
                  <View style={{ ...row, flexWrap: "wrap" }}>
                    {have.map((k) => (
                      <Chip
                        key={k}
                        active
                        text={k + "  ×"}
                        on={() => H(toggle(have, k))}
                      />
                    ))}
                    <Chip text="Сбросить" on={() => H([])} />
                  </View>
                )}
                <ScrollView
                  horizontal
                  keyboardShouldPersistTaps="handled"
                  contentContainerStyle={{ gap: 7 }}
                >
                  {options.map((k) => (
                    <Chip
                      key={k}
                      text={"+ " + k}
                      on={() =>
                        add(
                          [...input.split(/[,;\n]/).slice(0, -1), k].join(","),
                        )
                      }
                    />
                  ))}
                </ScrollView>
              </>
            ) : (
              field(q, Q, "Найти блюдо по названию")
            )}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 7 }}
            >
              {["", ...new Set(dishes.map((d) => d.country))].map((k) => (
                <Chip
                  key={k}
                  active={k === country}
                  text={k || "Все кухни"}
                  on={() => C(k)}
                />
              ))}
            </ScrollView>
            <View style={spread}>
              <Text style={{ ...title, fontSize: 20 }}>
                {pantry && have.length
                  ? "Подходящие блюда"
                  : country || "Все блюда"}
              </Text>
              <Text style={small}>
                {list.length} из {dishes.length}
              </Text>
            </View>
            {!list.length && (
              <Text style={small}>
                {tab === 2 && !fav.length
                  ? "Нажмите на сердечко у рецепта, чтобы сохранить его здесь."
                  : "Ничего не нашли. Попробуйте изменить фильтры."}
              </Text>
            )}
            {pantry && have.length > 0 && list.length > 0 && (
              <View style={{ gap: 8 }}>
                <Chip
                  text={
                    shopping ? "Скрыть список покупок" : "Что нужно докупить?"
                  }
                  on={() => showShopping(!shopping)}
                />
                {shopping &&
                  list.map((d) => (
                    <Text key={d.id} style={small}>
                      <Text style={{ fontWeight: "700" }}>{d.name} — </Text>
                      {d.missing.length
                        ? d.missing.join(", ").toLowerCase()
                        : "всё есть"}
                    </Text>
                  ))}
              </View>
            )}
            <View style={{ gap: 9 }}>{list.map(card)}</View>
          </ScrollView>
          <View
            style={{
              ...spread,
              paddingVertical: 11,
              borderTopWidth: 1,
              borderColor: "#e8e5dc",
              backgroundColor: "white",
            }}
          >
            {tabs.map((name, i) => (
              <Button
                key={name}
                on={() => {
                  T(i);
                  Q("");
                  C("");
                }}
                style={{ flex: 1, alignItems: "center", gap: 5 }}
              >
                <Icon
                  name={
                    ["book", "basket", "heart"][i] +
                    (tab === i ? "" : "-outline")
                  }
                  color={tab === i ? green : muted}
                  size={24}
                />
                <Text
                  style={{
                    fontSize: 12,
                    color: tab === i ? green : muted,
                    fontWeight: tab === i ? "800" : "500",
                  }}
                >
                  {name}
                </Text>
              </Button>
            ))}
          </View>
        </>
      )}
    </SafeAreaView>
  );
}
export default function App() {
  return (
    <SafeAreaProvider style={{ backgroundColor: "#eae9e1" }}>
      <Main />
    </SafeAreaProvider>
  );
}
