import { useState, useRef, useEffect } from "react";

const C = {
  bg: "#FAF7F2", card: "#FFFFFF", cardAlt: "#F5F0E8",
  sage: "#8BAF8D", sageDark: "#6B9470", sageLight: "#C8DEC9",
  peach: "#E8A87C", peachLight: "#F5D4BA", peachDark: "#D4855A",
  terracotta: "#C97B5A", cream: "#FDF5EC",
  muted: "#A09080", text: "#2D2A26", textLight: "#7A736A",
  border: "#EDE7DC", gradStart: "#D4E8D5", gradEnd: "#F5D4BA",
};
const fonts = `@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400&family=DM+Sans:wght@300;400;500&display=swap');`;

// ── helpers ───────────────────────────────────────────────────────────────────
const Avatar = ({ size = 36 }) => (
  <div style={{ width: size, height: size, borderRadius: "50%", background: `linear-gradient(135deg, ${C.sage}, ${C.peach})`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, fontSize: size * 0.38, color: "#fff", fontFamily: "'Cormorant Garamond', serif", fontWeight: 600 }}>Æ</div>
);
const Card = ({ children, style = {}, onClick }) => (
  <div onClick={onClick} style={{ background: C.card, borderRadius: 20, padding: 20, boxShadow: "0 2px 16px rgba(139,112,80,0.07)", border: `1px solid ${C.border}`, cursor: onClick ? "pointer" : "default", transition: "transform .15s, box-shadow .15s", ...style }}
    onMouseEnter={e => { if (onClick) { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 6px 24px rgba(139,112,80,0.13)"; } }}
    onMouseLeave={e => { if (onClick) { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = "0 2px 16px rgba(139,112,80,0.07)"; } }}>
    {children}
  </div>
);
const Tag = ({ children, color = C.sageLight }) => (
  <span style={{ background: color, borderRadius: 30, padding: "3px 11px", fontSize: 11, fontWeight: 500, color: C.text, fontFamily: "'DM Sans', sans-serif", letterSpacing: .3 }}>{children}</span>
);
const Pill = ({ label, active, onClick }) => (
  <button onClick={onClick} style={{ border: "none", borderRadius: 30, padding: "8px 20px", cursor: "pointer", fontFamily: "'DM Sans', sans-serif", fontSize: 13, fontWeight: 500, background: active ? C.sage : C.cardAlt, color: active ? "#fff" : C.textLight, transition: "all .2s" }}>{label}</button>
);


// ── photo hook — direct stable Unsplash photo URLs (no API key, no redirect) ──
const photoCache = {};

const FOOD_PHOTOS = {
  // proteins & fish
  "salmon":       "1519708227418-c8fd9a32b7a2",
  "tuna":         "1611143669185-af224c5e3252",
  "chicken":      "1598103442097-8b74394b95c1",
  "beef":         "1544025162-d76694265947",
  "steak":        "1546833999-b9f581a1996d",
  "lamb":         "1529692236671-f1f6cf9683ba",
  "turkey":       "1574672280600-4accfa5b6f98",
  "shrimp":       "1565680018434-b513d5e5fd47",
  "cod":          "1519708227418-c8fd9a32b7a2",
  "fish":         "1467003909585-2f8a72700288",
  "tofu":         "1546069901-ba9599a7e63c",
  "eggs":         "1604908176997-125f25cc6f3d",
  "egg":          "1510693206972-df098062cb71",
  // specific dishes
  "shakshuka":    "1590412200988-a436970781fa",
  "biryani":      "1563379091339-03b21ab4a4f8",
  "curry":        "1565557623262-b51c2513a641",
  "ramen":        "1569718212165-3a8278d5f624",
  "sushi":        "1579584425555-c3ce17fd4351",
  "noodles":      "1555126634-323283e090fa",
  "pasta":        "1563379926898-05f4575a45d8",
  "pizza":        "1565299624946-b28f40a0ae38",
  "tacos":        "1565299585323-38d6b0865b47",
  "burger":       "1568901346375-23c9450c58cd",
  "stir":         "1512058564366-18510be2db19",
  "miso":         "1547592180-85f173990554",
  "teriyaki":     "1547592180-85f173990554",
  "hummus":       "1505253716362-afaea1d3d1af",
  "falafel":      "1546554137-f86b9593a222",
  "lentil":       "1547592180-85f173990554",
  "soup":         "1547592180-85f173990554",
  "omelette":     "1510693206972-df098062cb71",
  "wrap":         "1626700051175-6818013e1d4f",
  "sandwich":     "1528735602780-2552fd46c7af",
  // grains & veg
  "quinoa":       "1512621776951-a57141f2eefd",
  "salad":        "1540420773420-3366772f4999",
  "rice":         "1603133872878-684f208fb84b",
  "bowl":         "1512621776951-a57141f2eefd",
  // cuisine types
  "mediterranean":"1540189549336-e6e99c3679fe",
  "greek":        "1594212699903-ec8a3eca50f5",
  "indian":       "1585937421612-70a008356fbe",
  "mexican":      "1513456852971-30c0b8199d4d",
  "japanese":     "1617196034183-421b4040ed20",
  "thai":         "1562565652-a0d8f0c59eb4",
  "italian":      "1563379926898-05f4575a45d8",
  "asian":        "1512058564366-18510be2db19",
  // fallback
  "default":      "1490645935967-10de6ba17061",
};

function getMealPhotoUrl(mealName) {
  if (!mealName) return null;
  const lower = mealName.toLowerCase();
  for (const [keyword, photoId] of Object.entries(FOOD_PHOTOS)) {
    if (keyword !== "default" && lower.includes(keyword)) {
      return `https://images.unsplash.com/photo-${photoId}?w=800&q=80&fit=crop&crop=center`;
    }
  }
  // deterministic fallback from pool
  const ids = Object.values(FOOD_PHOTOS);
  const seed = lower.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  return `https://images.unsplash.com/photo-${ids[seed % ids.length]}?w=800&q=80&fit=crop&crop=center`;
}

function useMealPhoto(mealName) {
  const url = mealName ? getMealPhotoUrl(mealName) : null;
  return { url, loading: false };
}

// ── meal photo component ──────────────────────────────────────────────────────
function MealPhoto({ name, height = 180, borderRadius = "16px 16px 0 0", style = {} }) {
  const { url, loading } = useMealPhoto(name);
  return (
    <div style={{ width: "100%", height, borderRadius, overflow: "hidden", background: `linear-gradient(135deg, ${C.sageLight}, ${C.peachLight})`, flexShrink: 0, position: "relative", ...style }}>
      {loading && (
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ width: 28, height: 28, borderRadius: "50%", border: `3px solid ${C.sage}`, borderTopColor: "transparent", animation: "spin .8s linear infinite" }} />
        </div>
      )}
      {url && (
        <img src={url} alt={name} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", transition: "opacity .4s", opacity: loading ? 0 : 1 }} onLoad={e => e.target.style.opacity = 1} />
      )}
      {!url && !loading && (
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 40 }}>🍽️</div>
      )}
    </div>
  );
}

// ── toast notification ────────────────────────────────────────────────────────
function Toast({ message, visible }) {
  return (
    <div style={{
      position: "fixed", bottom: 90, left: "50%", transform: `translateX(-50%) translateY(${visible ? 0 : 20}px)`,
      background: C.sageDark, color: "#fff", borderRadius: 30, padding: "10px 20px",
      fontFamily: "'DM Sans', sans-serif", fontSize: 13, fontWeight: 500,
      boxShadow: "0 4px 20px rgba(0,0,0,0.15)", zIndex: 300,
      opacity: visible ? 1 : 0, transition: "all .3s", pointerEvents: "none", whiteSpace: "nowrap",
    }}>{message}</div>
  );
}

// ── ONBOARDING ────────────────────────────────────────────────────────────────
function Onboarding({ onDone }) {
  const [step, setStep] = useState(0);
  const [data, setData] = useState({ name: "", diet: "", cuisines: [], prepTime: "" });
  const steps = [
    { title: "Welcome to Ævi", sub: "Your personal meal prep assistant", field: "name", type: "text", label: "What shall we call you?", placeholder: "Your first name" },
    { title: "Dietary style", sub: "So Ævi can tailor every meal", field: "diet", type: "choice", choices: ["No restrictions", "Vegetarian", "Vegan", "Gluten-free", "High protein", "Low carb"] },
    { title: "Favourite cuisines", sub: "Pick as many as you like", field: "cuisines", type: "multi", choices: ["Mediterranean", "Asian", "Mexican", "Italian", "Middle Eastern", "American", "Indian", "Japanese"] },
    { title: "Prep time", sub: "How long do you want to spend cooking?", field: "prepTime", type: "choice", choices: ["Under 20 min", "20–40 min", "40–60 min", "I love slow cooking"] },
  ];
  const s = steps[step];
  const canNext = s.type === "multi" ? data.cuisines.length > 0 : !!data[s.field];
  const toggleCuisine = (c) => setData(prev => ({ ...prev, cuisines: prev.cuisines.includes(c) ? prev.cuisines.filter(x => x !== c) : [...prev.cuisines, c] }));
  return (
    <div style={{ minHeight: "100vh", background: `linear-gradient(160deg, ${C.gradStart} 0%, ${C.bg} 40%, ${C.gradEnd} 100%)`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 24 }}>
      <div style={{ marginBottom: 48, textAlign: "center" }}>
        <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 46, fontWeight: 300, color: C.text, letterSpacing: 5 }}>Ævi</div>
        <div style={{ fontSize: 11, color: C.muted, letterSpacing: 3, textTransform: "uppercase", marginTop: 3 }}>meal prep · reimagined</div>
      </div>
      <div style={{ display: "flex", gap: 8, marginBottom: 36 }}>
        {steps.map((_, i) => <div key={i} style={{ width: i === step ? 26 : 8, height: 8, borderRadius: 4, background: i <= step ? C.sage : C.border, transition: "all .3s" }} />)}
      </div>
      <Card style={{ width: "100%", maxWidth: 400, padding: 32 }}>
        <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 28, fontWeight: 400, color: C.text, margin: "0 0 6px" }}>{s.title}</h2>
        <p style={{ color: C.textLight, fontSize: 14, fontFamily: "'DM Sans', sans-serif", margin: "0 0 26px" }}>{s.sub}</p>
        {s.type === "text" && <div><label style={{ fontSize: 12, color: C.muted, fontFamily: "'DM Sans', sans-serif", display: "block", marginBottom: 8 }}>{s.label}</label><input value={data[s.field]} onChange={e => setData({ ...data, [s.field]: e.target.value })} placeholder={s.placeholder} onKeyDown={e => e.key === "Enter" && canNext && (step < steps.length - 1 ? setStep(step + 1) : onDone(data))} style={{ width: "100%", border: `1.5px solid ${C.border}`, borderRadius: 12, padding: "13px 16px", fontFamily: "'DM Sans', sans-serif", fontSize: 15, color: C.text, background: C.cream, outline: "none", boxSizing: "border-box" }} autoFocus /></div>}
        {s.type === "choice" && <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>{s.choices.map(c => <button key={c} onClick={() => setData({ ...data, [s.field]: c })} style={{ border: `1.5px solid ${data[s.field] === c ? C.sage : C.border}`, borderRadius: 12, padding: "13px 18px", textAlign: "left", cursor: "pointer", fontFamily: "'DM Sans', sans-serif", fontSize: 14, color: C.text, background: data[s.field] === c ? C.sageLight : C.cream, transition: "all .2s" }}>{c}</button>)}</div>}
        {s.type === "multi" && <div style={{ display: "flex", flexWrap: "wrap", gap: 9 }}>{s.choices.map(c => <button key={c} onClick={() => toggleCuisine(c)} style={{ border: `1.5px solid ${data.cuisines.includes(c) ? C.sage : C.border}`, borderRadius: 30, padding: "9px 16px", cursor: "pointer", fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: C.text, background: data.cuisines.includes(c) ? C.sageLight : C.cream, transition: "all .2s" }}>{c}</button>)}</div>}
        <button disabled={!canNext} onClick={() => { if (step < steps.length - 1) setStep(step + 1); else onDone(data); }} style={{ marginTop: 28, width: "100%", border: "none", borderRadius: 14, padding: 15, background: canNext ? `linear-gradient(90deg, ${C.sage}, ${C.sageDark})` : C.border, color: "#fff", fontFamily: "'DM Sans', sans-serif", fontSize: 15, fontWeight: 500, cursor: canNext ? "pointer" : "default", transition: "all .2s" }}>
          {step < steps.length - 1 ? "Continue →" : "Start cooking ✦"}
        </button>
      </Card>
    </div>
  );
}

// ── ACTION PARSER — turns AI JSON actions into real app state changes ─────────
function parseAndExecuteActions(actionsJson, { savedMeals, setSavedMeals, shoppingList, setShoppingList, setToast, setTab }) {
  try {
    const parsed = typeof actionsJson === "string" ? JSON.parse(actionsJson) : actionsJson;
    const actions = Array.isArray(parsed) ? parsed : [parsed];
    const toastMessages = [];

    actions.forEach(action => {
      if (!action || !action.type) return;

      switch (action.type) {

        case "ADD_MEAL": {
          // action: { type, name, day, tag, content, ingredients: [{item, amount, unit}] }
          const meal = {
            id: Date.now() + Math.random(),
            name: action.name || "New Meal",
            day: action.day || null,
            tag: action.tag || "Meal",
            content: action.content || "",
            ingredients: (action.ingredients || []).map(ing => ({ ...ing, servings: 1 })),
            date: new Date().toISOString(),
          };
          setSavedMeals(prev => {
            // if a day is specified, replace that slot (index 0=Mon … 4=Fri)
            const days = ["monday","tuesday","wednesday","thursday","friday"];
            if (action.day) {
              const idx = days.indexOf(action.day.toLowerCase());
              if (idx !== -1) {
                const next = [...prev];
                while (next.length <= idx) next.push(null);
                next[idx] = meal;
                return next.filter(Boolean);
              }
            }
            return [...prev, meal];
          });
          toastMessages.push(`✓ "${meal.name}" added to your meals`);
          break;
        }

        case "ADD_WEEK_PLAN": {
          // action: { type, meals: [{name, day, tag, content, ingredients}] }
          const newMeals = (action.meals || []).map((m, i) => ({
            id: Date.now() + i,
            name: m.name, day: m.day, tag: m.tag || "Meal",
            content: m.content || "", date: new Date().toISOString(),
            ingredients: (m.ingredients || []).map(ing => ({ ...ing, servings: 1 })),
          }));
          setSavedMeals(newMeals);
          toastMessages.push(`✓ Week plan set — ${newMeals.length} meals added`);
          break;
        }

        case "REMOVE_MEAL": {
          // action: { type, name } or { type, day }
          setSavedMeals(prev => prev.filter(m => {
            if (action.name) return !m.name.toLowerCase().includes(action.name.toLowerCase());
            if (action.day) return m.day?.toLowerCase() !== action.day.toLowerCase();
            return true;
          }));
          toastMessages.push(`✓ Meal removed`);
          break;
        }

        case "ADD_TO_SHOPPING": {
          // action: { type, items: [{item, amount, unit, mealName}] }
          const newItems = (action.items || []).map(it => ({ ...it, mealId: `manual_${Date.now()}`, servings: 1 }));
          setShoppingList(prev => [...prev, ...newItems]);
          toastMessages.push(`✓ ${newItems.length} item${newItems.length > 1 ? "s" : ""} added to shopping list`);
          break;
        }

        case "CLEAR_SHOPPING": {
          setShoppingList([]);
          toastMessages.push("✓ Shopping list cleared");
          break;
        }

        case "ADD_MEAL_TO_SHOPPING": {
          // action: { type, mealName } — find saved meal and add its ingredients
          const found = savedMeals.find(m => m.name.toLowerCase().includes((action.mealName || "").toLowerCase()));
          if (found && found.ingredients?.length) {
            const items = found.ingredients.map(ing => ({ ...ing, mealId: found.id, mealName: found.name }));
            setShoppingList(prev => [...prev.filter(i => i.mealId !== found.id), ...items]);
            toastMessages.push(`✓ Ingredients for "${found.name}" added to list`);
          }
          break;
        }

        case "NAVIGATE": {
          if (action.tab) setTab(action.tab);
          break;
        }

        default: break;
      }
    });

    if (toastMessages.length > 0) setToast(toastMessages[0]);
  } catch (e) {
    // not valid JSON actions — ignore, just display as text
  }
}


// ── extract meal name(s) from an AI message ───────────────────────────────────
function extractMealNames(text) {
  const matches = [...text.matchAll(/\*\*([^*]{3,50})\*\*/g)];
  // filter to likely meal names — not short labels or action words
  const skip = new Set(["note","tip","ingredients","instructions","steps","prep","cook","total","serves","serving"]);
  return matches
    .map(m => m[1].trim())
    .filter(n => n.split(" ").length <= 8 && !skip.has(n.toLowerCase()) && !/^(monday|tuesday|wednesday|thursday|friday|add|remove|swap|update)$/i.test(n))
    .slice(0, 3); // max 3 photos per message
}

// ── inline chat photo card ────────────────────────────────────────────────────
function ChatPhoto({ mealName }) {
  const { url, loading } = useMealPhoto(mealName);
  if (!url && !loading) return null;
  return (
    <div style={{ borderRadius: 14, overflow: "hidden", marginBottom: 10, position: "relative", height: 180, background: `linear-gradient(135deg, ${C.sageLight}, ${C.peachLight})` }}>
      {loading && (
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ width: 22, height: 22, borderRadius: "50%", border: `2.5px solid ${C.sage}`, borderTopColor: "transparent", animation: "spin .8s linear infinite" }} />
        </div>
      )}
      {url && (
        <>
          <img src={url} alt={mealName} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(45,42,38,0.5) 0%, transparent 50%)" }} />
          <div style={{ position: "absolute", bottom: 10, left: 12, right: 12 }}>
            <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 17, fontWeight: 400, color: "#fff", textShadow: "0 1px 6px rgba(0,0,0,0.4)" }}>{mealName}</div>
          </div>
        </>
      )}
    </div>
  );
}


// ── small photo for multi-meal grid in chat ───────────────────────────────────
function ChatPhotoSmall({ mealName }) {
  const { url, loading } = useMealPhoto(mealName);
  return (
    <>
      {loading && <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}><div style={{ width: 18, height: 18, borderRadius: "50%", border: `2px solid ${C.sage}`, borderTopColor: "transparent", animation: "spin .8s linear infinite" }} /></div>}
      {url && <img src={url} alt={mealName} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />}
      {!url && !loading && <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24 }}>🍽️</div>}
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, background: "linear-gradient(to top, rgba(45,42,38,0.6), transparent)", padding: "16px 6px 5px" }}>
        <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 10, color: "#fff", fontWeight: 500, lineHeight: 1.2, textAlign: "center" }}>{mealName.split(" ").slice(0,3).join(" ")}</div>
      </div>
    </>
  );
}

// ── CHAT ──────────────────────────────────────────────────────────────────────
function Chat({ user, messages, setMessages, savedMeals, setSavedMeals, shoppingList, setShoppingList, setTab, setToast }) {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const suggestions = [
    "Plan my week — surprise me",
    "Quick high-protein dinner, no dairy",
    "Something Japanese under 20 mins",
    "Mediterranean lunch with lots of protein",
  ];

  // Current state context for the AI
  const stateContext = () => {
    const mealSummary = savedMeals.length > 0
      ? savedMeals.map((m, i) => `${["Monday","Tuesday","Wednesday","Thursday","Friday"][i] || "Slot "+(i+1)}: ${m.name}`).join(", ")
      : "No meals saved yet";
    const shopSummary = shoppingList.length > 0
      ? [...new Set(shoppingList.map(i => i.mealName || i.item))].slice(0,5).join(", ") + (shoppingList.length > 5 ? "…" : "")
      : "Empty";
    return `\nCurrent app state:\n- Meal plan: ${mealSummary}\n- Shopping list: ${shopSummary}`;
  };

  const systemPrompt = `You are Ævi, a warm, inspiring personal meal prep assistant embedded inside an app. You can directly update the user's meal plan and shopping list by including a special JSON block in your response.

━━━ USER PROFILE ━━━
Name: ${user.name}
Dietary style: ${user.diet}
Favourite cuisines: ${user.cuisines.join(", ")}
Max prep time: ${user.prepTime}
Goal: ${user.goal || "Eat healthier"}
Recipe style: ${user.adventurousness || "Very adventurous — surprise me"}
NEVER use these ingredients: ${(user.avoidances || []).join(", ")} — no exceptions, not even traces

━━━ COOKING RULES (always follow) ━━━
1. Every recipe must be completable in ${user.prepTime} — be realistic about timing
2. Dairy nuance — NO regular cow's milk or milk-based drinks. YES to cheese (all types), Greek yoghurt, and butter freely. For cream in recipes, use it if it makes the dish exceptional but suggest lactose-free cream or soy cream as the default — mention it naturally (e.g. 'lactose-free cream works beautifully here')
3. ZERO spicy food — no chilli, chilli flakes, sriracha, harissa, jalapeño, cayenne, or hot sauces. Flavour with herbs, citrus, garlic, cumin, turmeric, smoked paprika instead
4. High protein in every meal — minimum 30g protein per serving. Prioritise: chicken, turkey, fish, legumes, tofu, eggs, lean beef
5. Draw from these cuisines creatively: ${user.cuisines.join(", ")}
6. Be adventurous — avoid generic "grilled chicken + salad" meals. Offer exciting, specific dishes with real flavour combinations
7. Healthy means: whole foods, fibre-rich, minimal processed ingredients, balanced macros

━━━ FORMAT RULES ━━━
- Bold the meal name at the top: **Meal Name**
- Give 3–4 prep steps as bullet points
- Always end with a 🛒 Ingredients: section with a bulleted list of exact amounts (grams/ml/pieces)
- Keep total response under 280 words per recipe
- IMPORTANT: The app automatically shows a real food photo for every meal you suggest. NEVER say you can't share photos or suggest searching elsewhere for images — photos are handled automatically by the app.

${stateContext()}

━━━ ACTION INSTRUCTIONS ━━━
When the user asks you to DO something (add a meal, plan their week, update shopping list, swap a meal, remove something), you MUST include an ACTIONS block at the END of your response:

<ACTIONS>
[{"type":"ACTION_TYPE", ...params}]
</ACTIONS>

Available action types:

1. ADD_MEAL — add or update a single meal
{"type":"ADD_MEAL","name":"Shakshuka","day":"monday","tag":"Mediterranean","content":"Full recipe text here...","ingredients":[{"item":"Eggs","amount":4,"unit":"pcs"},{"item":"Crushed tomatoes","amount":400,"unit":"g"}]}

2. ADD_WEEK_PLAN — replace the entire week plan
{"type":"ADD_WEEK_PLAN","meals":[{"name":"...","day":"monday","tag":"...","content":"...","ingredients":[...]}, ...5 meals total]}

3. REMOVE_MEAL — remove a meal by name or day
{"type":"REMOVE_MEAL","day":"tuesday"}

4. ADD_TO_SHOPPING — add specific items to shopping list
{"type":"ADD_TO_SHOPPING","items":[{"item":"Chicken breast","amount":500,"unit":"g","mealName":"Meal name"}]}

5. ADD_MEAL_TO_SHOPPING — add all ingredients of a saved meal to the list
{"type":"ADD_MEAL_TO_SHOPPING","mealName":"Shakshuka"}

6. CLEAR_SHOPPING — clear the entire shopping list
{"type":"CLEAR_SHOPPING"}

7. NAVIGATE — switch app tab
{"type":"NAVIGATE","tab":"meals"}

IMPORTANT:
- Always include actions when the user is asking you to update something
- You can combine multiple actions: [{"type":"ADD_MEAL",...}, {"type":"NAVIGATE","tab":"meals"}]
- The ACTIONS block is parsed by the app — valid JSON only, no comments
- Your human-readable reply goes BEFORE the ACTIONS block
- Never mention the JSON or ACTIONS block — just act naturally`;

  const send = async (text) => {
    const msg = text || input.trim(); if (!msg) return;
    setInput("");
    const newMessages = [...messages, { role: "user", content: msg }];
    setMessages(newMessages); setLoading(true);
    try {
      const apiKey = import.meta.env.VITE_ANTHROPIC_API_KEY || "";
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST", headers: { "Content-Type": "application/json", ...(apiKey && { "x-api-key": apiKey }) },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514", max_tokens: 2000,
          system: systemPrompt,
          messages: newMessages.map(m => ({ role: m.role, content: m.content })),
        }),
      });
      const data = await res.json();
      let fullReply = data.content?.[0]?.text || "Could you rephrase that?";

      // extract and execute actions
      const actionMatch = fullReply.match(/<ACTIONS>([\s\S]*?)<\/ACTIONS>/);
      let actionsJson = null;
      if (actionMatch) {
        actionsJson = actionMatch[1].trim();
        fullReply = fullReply.replace(/<ACTIONS>[\s\S]*?<\/ACTIONS>/, "").trim();
        // execute actions
        parseAndExecuteActions(actionsJson, { savedMeals, setSavedMeals, shoppingList, setShoppingList, setToast, setTab });
      }

      setMessages([...newMessages, { role: "assistant", content: fullReply, actions: actionsJson }]);
    } catch {
      setMessages([...newMessages, { role: "assistant", content: "Connection hiccup — try again in a moment!", actions: null }]);
    }
    setLoading(false);
  };

  const renderMsg = (text) => {
    return text.split("\n").map((line, i) => {
      const parts = line.split(/(\*\*[^*]+\*\*)/).map((p, j) =>
        p.startsWith("**") ? <strong key={j} style={{ color: C.sageDark }}>{p.slice(2,-2)}</strong> : p
      );
      const isBullet = line.trim().startsWith("-") || line.trim().startsWith("•");
      return (
        <div key={i} style={{ display: isBullet ? "flex" : "block", gap: isBullet ? 6 : 0, marginBottom: line.trim() === "" ? 6 : 2 }}>
          {isBullet && <span style={{ color: C.sage, flexShrink: 0, marginTop: 1 }}>·</span>}
          <span>{parts}</span>
        </div>
      );
    });
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "calc(100vh - 120px)" }}>
      {/* header */}
      <div style={{ padding: "18px 20px 14px", borderBottom: `1px solid ${C.border}`, display: "flex", alignItems: "center", gap: 12 }}>
        <Avatar size={42} />
        <div>
          <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 20, fontWeight: 500, color: C.text }}>Ævi</div>
          <div style={{ fontSize: 12, color: C.sage, fontFamily: "'DM Sans', sans-serif" }}>● Your meal assistant</div>
        </div>
        <div style={{ marginLeft: "auto", display: "flex", gap: 8 }}>
          <button onClick={() => { if (window.confirm("Clear chat history?")) { setMessages([{ role: "assistant", content: "Chat cleared! I'm still here — what shall we cook? 🌿", actions: null }]); }}} style={{ border: "none", background: "transparent", fontSize: 12, color: C.muted, cursor: "pointer", fontFamily: "'DM Sans', sans-serif", padding: "7px 8px" }}>Clear</button>
          <button onClick={() => setTab("meals")} style={{ border: "none", background: C.cardAlt, borderRadius: 10, padding: "7px 14px", fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: C.textLight, cursor: "pointer" }}>My meals ›</button>
        </div>
      </div>

      {/* messages */}
      <div style={{ flex: 1, overflowY: "auto", padding: "20px 20px 10px", display: "flex", flexDirection: "column", gap: 16 }}>
        {messages.map((m, i) => (
          <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: m.role === "user" ? "flex-end" : "flex-start", gap: 6 }}>
            <div style={{ display: "flex", gap: 10, alignItems: "flex-start", flexDirection: m.role === "user" ? "row-reverse" : "row" }}>
              {m.role === "assistant" && <Avatar size={28} />}
              <div style={{ maxWidth: "82%", borderRadius: m.role === "user" ? "18px 18px 4px 18px" : "4px 18px 18px 18px", overflow: "hidden", background: m.role === "user" ? `linear-gradient(135deg, ${C.sage}, ${C.sageDark})` : C.card, color: m.role === "user" ? "#fff" : C.text, boxShadow: "0 2px 8px rgba(0,0,0,0.06)", fontFamily: "'DM Sans', sans-serif", fontSize: 14, lineHeight: 1.65, border: m.role === "assistant" ? `1px solid ${C.border}` : "none" }}>
                {/* photo(s) for assistant recipe messages */}
                {m.role === "assistant" && (() => {
                  const names = extractMealNames(m.content);
                  if (names.length === 0) return null;
                  return (
                    <div style={{ padding: names.length > 1 ? "10px 10px 0" : "0" }}>
                      {names.length === 1 ? (
                        <ChatPhoto mealName={names[0]} />
                      ) : (
                        <div style={{ display: "flex", gap: 6, padding: "10px 10px 0" }}>
                          {names.map(n => (
                            <div key={n} style={{ flex: 1, borderRadius: 10, overflow: "hidden", height: 100, position: "relative", background: `linear-gradient(135deg, ${C.sageLight}, ${C.peachLight})` }}>
                              <ChatPhotoSmall mealName={n} />
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })()}
                <div style={{ padding: "12px 16px" }}>
                  {m.role === "assistant" ? renderMsg(m.content) : m.content}
                </div>
              </div>
            </div>
            {/* action pill */}
            {m.role === "assistant" && m.actions && (
              <div style={{ marginLeft: 38, display: "flex", gap: 6, flexWrap: "wrap" }}>
                <button onClick={() => setTab("meals")} style={{ border: "none", borderRadius: 20, padding: "5px 12px", background: C.sageLight, color: C.sageDark, fontFamily: "'DM Sans', sans-serif", fontSize: 11, fontWeight: 500, cursor: "pointer" }}>
                  ✓ Updated · View in My Meals →
                </button>
              </div>
            )}
          </div>
        ))}
        {loading && (
          <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
            <Avatar size={28} />
            <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: "18px 18px 18px 4px", padding: "12px 16px" }}>
              <div style={{ display: "flex", gap: 5 }}>{[0,1,2].map(i => <div key={i} style={{ width: 7, height: 7, borderRadius: "50%", background: C.muted, animation: `bounce 1.2s ${i*0.2}s infinite` }} />)}</div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* suggestions */}
      {messages.length <= 1 && (
        <div style={{ padding: "4px 20px 10px", display: "flex", gap: 8, flexWrap: "wrap" }}>
          {suggestions.map(s => (
            <button key={s} onClick={() => send(s)} style={{ border: `1px solid ${C.border}`, borderRadius: 20, padding: "7px 14px", background: C.cream, fontSize: 12, color: C.textLight, cursor: "pointer", fontFamily: "'DM Sans', sans-serif" }}>{s}</button>
          ))}
        </div>
      )}

      {/* input */}
      <div style={{ padding: "10px 16px 20px", borderTop: `1px solid ${C.border}`, display: "flex", gap: 10 }}>
        <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === "Enter" && !loading && send()} placeholder="Ask Ævi to plan, swap, add to list…" style={{ flex: 1, border: `1.5px solid ${C.border}`, borderRadius: 14, padding: "12px 16px", fontFamily: "'DM Sans', sans-serif", fontSize: 14, color: C.text, background: C.cream, outline: "none" }} />
        <button onClick={() => send()} disabled={loading || !input.trim()} style={{ border: "none", borderRadius: 14, padding: "12px 18px", background: input.trim() ? `linear-gradient(135deg, ${C.sage}, ${C.sageDark})` : C.border, color: "#fff", cursor: input.trim() ? "pointer" : "default", fontSize: 18, transition: "all .2s" }}>↑</button>
      </div>
    </div>
  );
}

// ── MEAL MODAL ────────────────────────────────────────────────────────────────
function MealModal({ meal, onClose, shoppingList, setShoppingList }) {
  const inList = shoppingList.some(i => i.mealId === meal.id);
  const addToList = () => {
    const items = meal.ingredients.map(ing => ({ ...ing, mealId: meal.id, mealName: meal.name }));
    setShoppingList(prev => [...prev.filter(i => i.mealId !== meal.id), ...items]);
  };
  const renderContent = (text) => text.split("\n").map((line, i) => {
    const parts = line.split(/(\*\*[^*]+\*\*)/).map((p, j) => p.startsWith("**") ? <strong key={j} style={{ color: C.sageDark }}>{p.slice(2,-2)}</strong> : p);
    const isBullet = line.trim().startsWith("-") || line.trim().startsWith("•");
    return <div key={i} style={{ display: isBullet ? "flex" : "block", gap: isBullet ? 6 : 0, marginBottom: line.trim() === "" ? 6 : 2 }}>{isBullet && <span style={{ color: C.sage, flexShrink: 0 }}>·</span>}<span>{parts}</span></div>;
  });
  const { url: heroUrl } = useMealPhoto(meal.name);
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(45,42,38,0.5)", zIndex: 200, display: "flex", alignItems: "flex-end", justifyContent: "center" }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{ background: C.bg, borderRadius: "24px 24px 0 0", width: "100%", maxWidth: 480, maxHeight: "90vh", overflowY: "auto", animation: "slideUp .25s ease" }}>
        {/* hero image */}
        <div style={{ position: "relative", height: 220, borderRadius: "24px 24px 0 0", overflow: "hidden", background: `linear-gradient(135deg, ${C.sageLight}, ${C.peachLight})`, flexShrink: 0 }}>
          {heroUrl && <img src={heroUrl} alt={meal.name} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />}
          {!heroUrl && <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 56 }}>🍽️</div>}
          {/* gradient overlay */}
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(45,42,38,0.55) 0%, transparent 60%)" }} />
          {/* drag handle */}
          <div style={{ position: "absolute", top: 12, left: "50%", transform: "translateX(-50%)", width: 40, height: 4, background: "rgba(255,255,255,0.5)", borderRadius: 2 }} />
          {/* title overlay */}
          <div style={{ position: "absolute", bottom: 16, left: 20, right: 20 }}>
            <div style={{ display: "flex", gap: 6, marginBottom: 6, flexWrap: "wrap" }}>
              {meal.tag && <Tag color="rgba(255,255,255,0.25)">{meal.tag}</Tag>}
              {meal.day && <Tag color="rgba(255,255,255,0.25)">{meal.day.charAt(0).toUpperCase() + meal.day.slice(1)}</Tag>}
            </div>
            <h3 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 28, fontWeight: 400, color: "#fff", margin: 0, textShadow: "0 1px 8px rgba(0,0,0,0.3)" }}>{meal.name}</h3>
          </div>
        </div>
        <div style={{ padding: "20px 20px 40px" }}>
        {meal.content && <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: C.text, lineHeight: 1.7, marginBottom: 20 }}>{renderContent(meal.content)}</div>}
        {meal.ingredients?.length > 0 && (
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: C.muted, textTransform: "uppercase", letterSpacing: 1, marginBottom: 10 }}>Ingredients</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {meal.ingredients.map((ing, i) => (
                <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "9px 14px", background: C.cream, borderRadius: 10, border: `1px solid ${C.border}` }}>
                  <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: C.text }}>{ing.item}</span>
                  <span style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 16, color: C.sage }}>{ing.amount} <span style={{ fontSize: 12, color: C.muted }}>{ing.unit}</span></span>
                </div>
              ))}
            </div>
          </div>
        )}
        <button onClick={inList ? undefined : addToList} style={{ width: "100%", border: "none", borderRadius: 14, padding: 15, background: inList ? C.sageLight : `linear-gradient(90deg, ${C.sage}, ${C.sageDark})`, color: inList ? C.sageDark : "#fff", fontFamily: "'DM Sans', sans-serif", fontSize: 15, fontWeight: 500, cursor: inList ? "default" : "pointer", transition: "all .2s" }}>
          {inList ? "✓ In shopping list" : "🛒 Add ingredients to shopping list"}
        </button>
        </div>
      </div>
    </div>
  );
}

// ── SHOPPING LIST ─────────────────────────────────────────────────────────────
function ShoppingList({ shoppingList, setShoppingList, onBack }) {
  const [checked, setChecked] = useState({});
  const [servingsMap, setServingsMap] = useState({});
  const grouped = {};
  shoppingList.forEach(item => {
    const key = `${item.item.toLowerCase()}__${item.unit}`;
    if (!grouped[key]) grouped[key] = { ...item, totalBase: item.amount, sources: [item.mealName || item.item] };
    else { grouped[key].totalBase += item.amount; if (item.mealName && !grouped[key].sources.includes(item.mealName)) grouped[key].sources.push(item.mealName); }
  });
  const display = Object.entries(grouped);
  const checkedCount = Object.values(checked).filter(Boolean).length;
  const getS = (key) => servingsMap[key] || 1;
  const setS = (key, val) => setServingsMap(p => ({ ...p, [key]: Math.max(1, parseInt(val) || 1) }));
  return (
    <div style={{ padding: "20px 20px 100px", overflowY: "auto", height: "calc(100vh - 120px)" }}>
      <button onClick={onBack} style={{ border: "none", background: C.cardAlt, borderRadius: 10, padding: "8px 14px", fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: C.text, cursor: "pointer", marginBottom: 20 }}>← Back</button>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 16 }}>
        <div>
          <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 26, fontWeight: 400, color: C.text, margin: "0 0 2px" }}>Shopping List</h2>
          <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: C.muted }}>{checkedCount} of {display.length} items ticked</div>
        </div>
        {display.length > 0 && <button onClick={() => setShoppingList([])} style={{ border: "none", background: "transparent", fontSize: 12, color: C.muted, cursor: "pointer", fontFamily: "'DM Sans', sans-serif" }}>Clear all</button>}
      </div>
      {display.length > 0 && <div style={{ height: 5, background: C.border, borderRadius: 3, overflow: "hidden", marginBottom: 20 }}><div style={{ width: `${display.length ? checkedCount/display.length*100 : 0}%`, height: "100%", background: C.sage, borderRadius: 3, transition: "width .3s" }} /></div>}
      {display.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px 20px" }}>
          <div style={{ fontSize: 44, marginBottom: 14 }}>🛒</div>
          <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 22, color: C.text, marginBottom: 8 }}>Your list is empty</div>
          <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 14, color: C.muted, lineHeight: 1.6 }}>Ask Ævi to "add this week's meals to my shopping list" and it'll appear here instantly.</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {display.map(([key, d]) => {
            const servings = getS(key);
            const finalAmt = d.totalBase * servings;
            const isChecked = !!checked[key];
            return (
              <div key={key} style={{ background: isChecked ? C.cardAlt : C.card, borderRadius: 16, padding: "14px 16px", border: `1px solid ${C.border}`, opacity: isChecked ? 0.5 : 1, transition: "all .2s", boxShadow: isChecked ? "none" : "0 2px 10px rgba(139,112,80,0.06)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <button onClick={() => setChecked(p => ({ ...p, [key]: !p[key] }))} style={{ width: 24, height: 24, borderRadius: "50%", border: `2px solid ${isChecked ? C.sage : C.border}`, background: isChecked ? C.sage : "transparent", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, color: "#fff", fontSize: 12, transition: "all .2s" }}>{isChecked && "✓"}</button>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 500, fontSize: 14, color: C.text, textDecoration: isChecked ? "line-through" : "none" }}>{d.item}</div>
                    <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 18, color: C.sage, lineHeight: 1.2 }}>
                      {Number.isInteger(finalAmt) ? finalAmt : finalAmt.toFixed(1)} <span style={{ fontSize: 12, color: C.muted, fontFamily: "'DM Sans', sans-serif" }}>{d.unit}</span>
                      {servings > 1 && <span style={{ fontSize: 11, color: C.muted, fontFamily: "'DM Sans', sans-serif" }}> ×{servings}</span>}
                    </div>
                    <div style={{ fontSize: 11, color: C.muted, fontFamily: "'DM Sans', sans-serif", marginTop: 1 }}>From: {d.sources.join(", ")}</div>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
                    <div style={{ fontSize: 9, color: C.muted, fontFamily: "'DM Sans', sans-serif", textTransform: "uppercase", letterSpacing: .4 }}>Meals</div>
                    <div style={{ display: "flex", alignItems: "center", background: C.cardAlt, borderRadius: 20, border: `1px solid ${C.border}`, overflow: "hidden" }}>
                      <button onClick={() => setS(key, getS(key)-1)} style={{ border: "none", background: "transparent", width: 28, height: 28, cursor: "pointer", fontSize: 15, color: C.text }}>−</button>
                      <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, fontWeight: 500, minWidth: 18, textAlign: "center", color: C.text }}>{servings}</span>
                      <button onClick={() => setS(key, getS(key)+1)} style={{ border: "none", background: "transparent", width: 28, height: 28, cursor: "pointer", fontSize: 15, color: C.text }}>＋</button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}


// ── week meal card with photo thumbnail ──────────────────────────────────────
function WeekMealCard({ meal, onClick }) {
  const { url } = useMealPhoto(meal.name);
  return (
    <div onClick={onClick} style={{ flex: 1, borderRadius: 16, overflow: "hidden", background: C.card, border: `1px solid ${C.border}`, boxShadow: "0 2px 12px rgba(139,112,80,0.07)", cursor: "pointer", display: "flex", alignItems: "center", transition: "transform .15s, box-shadow .15s" }}
      onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 6px 20px rgba(139,112,80,0.13)"; }}
      onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = "0 2px 12px rgba(139,112,80,0.07)"; }}>
      {/* photo thumbnail */}
      <div style={{ width: 64, height: 64, flexShrink: 0, background: `linear-gradient(135deg, ${C.sageLight}, ${C.peachLight})`, overflow: "hidden", position: "relative" }}>
        {url ? <img src={url} alt={meal.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24 }}>🍽️</div>}
      </div>
      <div style={{ flex: 1, minWidth: 0, padding: "10px 12px" }}>
        <div style={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 500, fontSize: 14, color: C.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{meal.name}</div>
        {meal.tag && <Tag color={C.peachLight}>{meal.tag}</Tag>}
      </div>
      <div style={{ fontSize: 14, color: C.muted, paddingRight: 12 }}>›</div>
    </div>
  );
}

// ── saved meal card with full photo header ────────────────────────────────────
function SavedMealCard({ meal, onClick, onDelete }) {
  const { url } = useMealPhoto(meal.name);
  return (
    <div onClick={onClick} style={{ borderRadius: 20, overflow: "hidden", background: C.card, border: `1px solid ${C.border}`, boxShadow: "0 2px 16px rgba(139,112,80,0.07)", cursor: "pointer", transition: "transform .15s, box-shadow .15s" }}
      onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 6px 24px rgba(139,112,80,0.13)"; }}
      onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = "0 2px 16px rgba(139,112,80,0.07)"; }}>
      {/* photo header */}
      <div style={{ height: 140, background: `linear-gradient(135deg, ${C.sageLight}, ${C.peachLight})`, overflow: "hidden", position: "relative" }}>
        {url && <img src={url} alt={meal.name} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />}
        {!url && <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 44 }}>🍽️</div>}
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(45,42,38,0.45) 0%, transparent 55%)" }} />
        <button onClick={onDelete} style={{ position: "absolute", top: 10, right: 10, border: "none", background: "rgba(0,0,0,0.3)", borderRadius: "50%", width: 28, height: 28, cursor: "pointer", color: "#fff", fontSize: 14, display: "flex", alignItems: "center", justifyContent: "center", backdropFilter: "blur(4px)" }}>✕</button>
        {meal.tag && <div style={{ position: "absolute", bottom: 10, left: 12 }}><Tag color="rgba(255,255,255,0.22)">{meal.tag}</Tag></div>}
      </div>
      {/* info */}
      <div style={{ padding: "12px 16px 14px" }}>
        <div style={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 500, fontSize: 15, color: C.text, marginBottom: 6 }}>{meal.name}</div>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {meal.ingredients?.length > 0 && <Tag color={C.sageLight}>{meal.ingredients.length} ingredients</Tag>}
        </div>
      </div>
    </div>
  );
}

// ── MEALS TAB ─────────────────────────────────────────────────────────────────
function Meals({ user, savedMeals, setSavedMeals, shoppingList, setShoppingList }) {
  const [subTab, setSubTab] = useState("week");
  const [selectedMeal, setSelectedMeal] = useState(null);
  const [showShoppingList, setShowShoppingList] = useState(false);
  const shoppingBadge = [...new Set(shoppingList.map(i => i.mealId))].length;
  const weekDays = ["Monday","Tuesday","Wednesday","Thursday","Friday"];
  if (showShoppingList) return <ShoppingList shoppingList={shoppingList} setShoppingList={setShoppingList} onBack={() => setShowShoppingList(false)} />;
  return (
    <div style={{ padding: "20px 20px 100px", overflowY: "auto", height: "calc(100vh - 120px)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 26, fontWeight: 400, color: C.text, margin: 0 }}>Meals</h2>
        <button onClick={() => setShowShoppingList(true)} style={{ border: "none", borderRadius: 20, padding: "7px 14px", background: shoppingBadge > 0 ? `linear-gradient(90deg, ${C.sage}, ${C.sageDark})` : C.cardAlt, color: shoppingBadge > 0 ? "#fff" : C.muted, fontFamily: "'DM Sans', sans-serif", fontSize: 12, fontWeight: 500, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, transition: "all .2s" }}>
          🛒 {shoppingBadge > 0 ? `List (${shoppingBadge})` : "Shopping list"}
        </button>
      </div>
      <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
        <Pill label="Week plan" active={subTab === "week"} onClick={() => setSubTab("week")} />
        <Pill label="Saved" active={subTab === "saved"} onClick={() => setSubTab("saved")} />
      </div>

      {subTab === "week" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <Card style={{ background: `linear-gradient(135deg, ${C.sageLight}44, ${C.cream})`, padding: "16px 18px", marginBottom: 4 }}>
            <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 17, color: C.text, marginBottom: 4 }}>Your week at a glance</div>
            <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: C.textLight, margin: 0 }}>
              {savedMeals.length === 0 ? 'Ask Ævi to "plan my week" and meals will appear here.' : `${savedMeals.length} meal${savedMeals.length > 1 ? "s" : ""} planned · ${user.cuisines[0]}`}
            </p>
          </Card>
          {weekDays.map((day, i) => {
            const meal = savedMeals[i] || null;
            return (
              <div key={day} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ width: 44, flexShrink: 0, textAlign: "center" }}>
                  <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 13, color: C.muted }}>{day.slice(0,3)}</div>
                </div>
                {meal ? (
                  <WeekMealCard meal={meal} onClick={() => setSelectedMeal(meal)} />
                ) : (
                  <div style={{ flex: 1, borderRadius: 16, padding: "14px 16px", border: `1.5px dashed ${C.border}`, display: "flex", alignItems: "center", background: C.cream }}>
                    <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: C.muted }}>No meal planned</div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {subTab === "saved" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {savedMeals.length === 0 ? (
            <div style={{ textAlign: "center", padding: "60px 20px" }}>
              <div style={{ fontSize: 44, marginBottom: 14 }}>🍳</div>
              <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 22, color: C.text, marginBottom: 8 }}>No saved meals yet</div>
              <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 14, color: C.muted, lineHeight: 1.6 }}>Ask Ævi for recipe ideas or to plan your week.</p>
            </div>
          ) : savedMeals.map((meal) => (
            <SavedMealCard key={meal.id} meal={meal} onClick={() => setSelectedMeal(meal)} onDelete={e => { e.stopPropagation(); setSavedMeals(prev => prev.filter(m => m.id !== meal.id)); }} />
          ))}
        </div>
      )}

      {selectedMeal && <MealModal meal={selectedMeal} onClose={() => setSelectedMeal(null)} shoppingList={shoppingList} setShoppingList={setShoppingList} />}
    </div>
  );
}

// ── NAV BAR ───────────────────────────────────────────────────────────────────
function NavBar({ tab, setTab }) {
  return (
    <div style={{ position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)", width: "100%", maxWidth: 480, background: "rgba(255,255,255,0.94)", backdropFilter: "blur(14px)", borderTop: `1px solid ${C.border}`, display: "flex", padding: "10px 40px 18px", gap: 20, zIndex: 100 }}>
      {[{ id: "chat", label: "Ask Ævi", icon: "✦" }, { id: "meals", label: "My Meals", icon: "◎" }].map(it => (
        <button key={it.id} onClick={() => setTab(it.id)} style={{ flex: 1, border: "none", background: tab === it.id ? `linear-gradient(135deg, ${C.sage}, ${C.sageDark})` : C.cardAlt, borderRadius: 14, cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 4, padding: "10px 0", transition: "all .2s" }}>
          <div style={{ fontSize: 18, lineHeight: 1, color: tab === it.id ? "#fff" : C.muted }}>{it.icon}</div>
          <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, letterSpacing: .5, color: tab === it.id ? "#fff" : C.muted, fontWeight: tab === it.id ? 500 : 400 }}>{it.label}</div>
        </button>
      ))}
    </div>
  );
}

// ── ROOT ──────────────────────────────────────────────────────────────────────
const USER_PROFILE = {
  name: "Madalena",
  diet: "High protein",
  cuisines: ["Indian", "Mediterranean", "Asian", "Mexican", "Italian", "Middle Eastern", "Japanese"],
  prepTime: "Under 20 min",
  avoidances: ["Cow's milk / dairy milk", "Spicy food"],
  goal: "Eat healthier",
  adventurousness: "Very adventurous",
};

const WELCOME_MSG = {
  role: "assistant",
  content: `Hi Madalena! 👋 I'm Ævi, your personal meal assistant — and I already know you well.\n\nYou're after **high-protein** meals across **Indian, Mediterranean, Asian** and more cuisines, all in **under 20 minutes**. No spice, no cow's milk, and you want to be surprised — so expect bold, creative ideas, not safe salads. 🌿\n\nAsk me to plan your week, suggest tonight's dinner, swap a meal, or update your shopping list — I'll handle it all directly in the app.`,
  actions: null,
};

export default function App() {
  const user = USER_PROFILE;
  const [tab, setTab] = useState("chat");
  const [appReady, setAppReady] = useState(false);

  // ── persisted state ──
  const [messages, setMessages] = useState([WELCOME_MSG]);
  const [savedMeals, setSavedMeals] = useState([]);
  const [shoppingList, setShoppingList] = useState([]);

  const [toast, setToastMsg] = useState("");
  const [toastVisible, setToastVisible] = useState(false);
  const toastTimer = useRef(null);

  // ── load from storage on mount ──
  useEffect(() => {
    const load = async () => {
      try {
        const [msgRes, mealsRes, shopRes] = await Promise.all([
          window.storage.get("aevi:messages", true).catch(() => null),
          window.storage.get("aevi:savedMeals", true).catch(() => null),
          window.storage.get("aevi:shoppingList", true).catch(() => null),
        ]);
        if (msgRes?.value) {
          const saved = JSON.parse(msgRes.value);
          if (Array.isArray(saved) && saved.length > 0) setMessages(saved);
        }
        if (mealsRes?.value) {
          const saved = JSON.parse(mealsRes.value);
          if (Array.isArray(saved)) setSavedMeals(saved);
        }
        if (shopRes?.value) {
          const saved = JSON.parse(shopRes.value);
          if (Array.isArray(saved)) setShoppingList(saved);
        }
      } catch(e) { /* fresh start */ }
      setAppReady(true);
    };
    load();
  }, []);

  // ── persist messages whenever they change ──
  useEffect(() => {
    if (!appReady) return;
    // keep last 80 messages to stay within storage limits
    const toSave = messages.slice(-80);
    window.storage.set("aevi:messages", JSON.stringify(toSave), true).catch(() => {});
  }, [messages, appReady]);

  // ── persist meals ──
  useEffect(() => {
    if (!appReady) return;
    window.storage.set("aevi:savedMeals", JSON.stringify(savedMeals), true).catch(() => {});
  }, [savedMeals, appReady]);

  // ── persist shopping list ──
  useEffect(() => {
    if (!appReady) return;
    window.storage.set("aevi:shoppingList", JSON.stringify(shoppingList), true).catch(() => {});
  }, [shoppingList, appReady]);

  const setToast = (msg) => {
    setToastMsg(msg); setToastVisible(true);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastVisible(false), 2800);
  };

  if (!appReady) return (
    <div style={{ minHeight: "100vh", background: C.bg, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16 }}>
      <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 42, fontWeight: 300, color: C.text, letterSpacing: 4 }}>Ævi</div>
      <div style={{ width: 32, height: 32, borderRadius: "50%", border: `3px solid ${C.sage}`, borderTopColor: "transparent", animation: "spin .8s linear infinite" }} />
    </div>
  );

  return (
    <>
      <style>{fonts}</style>
      <style>{`* { box-sizing: border-box; margin: 0; padding: 0; } body { background: ${C.bg}; } @keyframes bounce { 0%,80%,100%{transform:translateY(0)} 40%{transform:translateY(-6px)} } @keyframes slideUp { from{transform:translateY(100%)} to{transform:translateY(0)} } @keyframes spin { to{transform:rotate(360deg)} } ::-webkit-scrollbar { width: 0; } input[type=number]::-webkit-inner-spin-button { -webkit-appearance: none; }`}</style>
      <div style={{ maxWidth: 480, margin: "0 auto", minHeight: "100vh", background: C.bg, fontFamily: "'DM Sans', sans-serif" }}>
        <div style={{ padding: "14px 20px 12px", display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: `1px solid ${C.border}`, background: "rgba(250,247,242,0.96)", backdropFilter: "blur(10px)", position: "sticky", top: 0, zIndex: 50 }}>
          <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 28, fontWeight: 300, color: C.text, letterSpacing: 3 }}>Ævi</div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: C.textLight }}>{user.diet} · No dairy · {user.cuisines[0]}</div>
            <Avatar size={30} />
          </div>
        </div>
        {tab === "chat" && <Chat user={user} messages={messages} setMessages={setMessages} savedMeals={savedMeals} setSavedMeals={setSavedMeals} shoppingList={shoppingList} setShoppingList={setShoppingList} setTab={setTab} setToast={setToast} />}
        {tab === "meals" && <Meals user={user} savedMeals={savedMeals} setSavedMeals={setSavedMeals} shoppingList={shoppingList} setShoppingList={setShoppingList} />}
        <NavBar tab={tab} setTab={setTab} />
        <Toast message={toast} visible={toastVisible} />
      </div>
    </>
  );
}
