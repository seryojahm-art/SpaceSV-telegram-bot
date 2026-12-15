import http from "node:http";

const TOKEN = process.env.BOT_TOKEN || "";
const WEBHOOK_SECRET = process.env.WEBHOOK_SECRET || "";
const APP_URL = process.env.APP_URL || "https://spacesv.pages.dev";
const PORT = Number(process.env.PORT || 10000);
const userLanguages = new Map();

const TEXT = {
  ru: {
    welcome: "🌌 Добро пожаловать в SpaceSV!\n\nЯ астрономический бот. Могу присылать интересные факты о космосе.\n\nКоманды: /fact, /help, /language\nСайт: " + APP_URL,
    help: "🔭 Команды SpaceSV:\n/start — начать\n/fact — случайный факт о космосе\n/language — выбрать язык\n/help — помощь",
    language: "Выбери язык:",
    languageSet: "✅ Язык изменён на русский.",
    unknown: "Я пока не знаю эту команду. Напиши /help.",
    factButton: "🔭 Факт",
    helpButton: "ℹ️ Помощь",
    facts: [
      "Свет от Солнца достигает Земли примерно за 8 минут 20 секунд.",
      "На Венере вращение вокруг оси длится дольше, чем её обращение вокруг Солнца.",
      "Галактика Андромеды находится примерно в 2,5 миллиона световых лет от Млечного Пути.",
      "У Юпитера есть система слабых колец, хотя их трудно заметить.",
      "Нейтронные звёзды — одни из самых плотных известных объектов во Вселенной."
    ]
  },
  en: {
    welcome: "🌌 Welcome to SpaceSV!\n\nI'm an astronomy bot. I can share interesting facts about space.\n\nCommands: /fact, /help, /language\nWebsite: " + APP_URL,
    help: "🔭 SpaceSV commands:\n/start — start\n/fact — random space fact\n/language — choose language\n/help — help",
    language: "Choose your language:",
    languageSet: "✅ Language changed to English.",
    unknown: "I don't know that command yet. Type /help.",
    factButton: "🔭 Fact",
    helpButton: "ℹ️ Help",
    facts: [
      "Sunlight takes about 8 minutes and 20 seconds to reach Earth.",
      "A sidereal rotation of Venus takes longer than its orbit around the Sun.",
      "The Andromeda Galaxy is about 2.5 million light-years from the Milky Way.",
      "Jupiter has a faint ring system, although it is difficult to observe.",
      "Neutron stars are among the densest known objects in the Universe."
    ]
  },
  hy: {
    welcome: "🌌 Բարի գալուստ SpaceSV։\n\nԵս աստղագիտության բոտ եմ և կարող եմ պատմել հետաքրքիր փաստեր տիեզերքի մասին։\n\nՀրամաններ՝ /fact, /help, /language\nԿայք՝ " + APP_URL,
    help: "🔭 SpaceSV հրամաններ՝\n/start — սկսել\n/fact — պատահական փաստ տիեզերքի մասին\n/language — ընտրել լեզուն\n/help — օգնություն",
    language: "Ընտրիր լեզուն՝",
    languageSet: "✅ Լեզուն փոխվեց հայերենի։",
    unknown: "Այս հրամանը դեռ չգիտեմ։ Գրիր /help։",
    factButton: "🔭 Փաստ",
    helpButton: "ℹ️ Օգնություն",
    facts: [
      "Արևի լույսը Երկիր է հասնում մոտ 8 րոպե 20 վայրկյանում։",
      "Վեներայի սեփական առանցքի շուրջ պտույտը ավելի երկար է, քան Արեգակի շուրջ պտույտը։",
      "Անդրոմեդա գալակտիկան Ծիր Կաթինից մոտ 2.5 միլիոն լուսային տարի հեռու է։",
      "Յուպիտերն ունի թույլ օղակների համակարգ, որը դժվար է դիտել։",
      "Նեյտրոնային աստղերը Տիեզերքի ամենախիտ հայտնի օբյեկտներից են։"
    ]
  }
};

function languageFromCode(code = "") {
  if (code.toLowerCase().startsWith("hy")) return "hy";
  if (code.toLowerCase().startsWith("en")) return "en";
  return "ru";
}

async function telegram(method, payload) {
  if (!TOKEN) throw new Error("BOT_TOKEN is missing. Add it in Render Environment.");
  const response = await fetch("https://api.telegram.org/bot" + TOKEN + "/" + method, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload)
  });
  const data = await response.json();
  if (!response.ok || !data.ok) {
    throw new Error("Telegram API " + method + " failed: " + JSON.stringify(data));
  }
  return data.result;
}

async function sendMessage(chatId, text, extra = {}) {
  return telegram("sendMessage", {
    chat_id: chatId,
    text,
    disable_web_page_preview: true,
    ...extra
  });
}

function languageKeyboard() {
  return {
    inline_keyboard: [[
      { text: "🇷🇺 Русский", callback_data: "lang:ru" },
      { text: "🇦🇲 Հայերեն", callback_data: "lang:hy" },
      { text: "🇬🇧 English", callback_data: "lang:en" }
    ]]
  };
}

function replyKeyboard(lang) {
  const t = TEXT[lang];
  return {
    keyboard: [[{ text: t.factButton }, { text: t.helpButton }]],
    resize_keyboard: true,
    is_persistent: true
  };
}

async function handleMessage(message) {
  if (!message?.chat?.id || typeof message.text !== "string") return;
  const lang = userLanguages.get(message.from?.id) || languageFromCode(message.from?.language_code);
  const t = TEXT[lang];
  const text = message.text.trim();
  const command = text.split(/\s+/)[0].split("@")[0].toLowerCase();

  if (command === "/start") {
    return sendMessage(message.chat.id, t.welcome, { reply_markup: replyKeyboard(lang) });
  }
  if (command === "/help" || text === t.helpButton) {
    return sendMessage(message.chat.id, t.help, { reply_markup: replyKeyboard(lang) });
  }
  if (command === "/language") {
    return sendMessage(message.chat.id, t.language, { reply_markup: languageKeyboard() });
  }
  if (command === "/fact" || text === t.factButton) {
    const facts = t.facts;
    const fact = facts[Math.floor(Math.random() * facts.length)];
    return sendMessage(message.chat.id, "🔭 " + fact, { reply_markup: replyKeyboard(lang) });
  }

  return sendMessage(message.chat.id, t.unknown, { reply_markup: replyKeyboard(lang) });
}

async function handleCallback(callback) {
  const match = /^lang:(ru|hy|en)$/.exec(callback?.data || "");
  if (!match || !callback.message?.chat?.id) return;
  const lang = match[1];
  if (callback.from?.id) userLanguages.set(callback.from.id, lang);
  await telegram("answerCallbackQuery", { callback_query_id: callback.id, text: TEXT[lang].languageSet });
  await sendMessage(callback.message.chat.id, TEXT[lang].welcome, {
    reply_markup: replyKeyboard(lang)
  });
}

async function handleUpdate(update) {
  if (update.callback_query) return handleCallback(update.callback_query);
  if (update.message) return handleMessage(update.message);
}

async function configureCommands() {
  if (!TOKEN) {
    console.warn("BOT_TOKEN is missing. Add it in Render → Environment.");
    return;
  }
  const commands = {
    ru: [
      { command: "start", description: "Начать работу с ботом" },
      { command: "fact", description: "Факт о космосе" },
      { command: "language", description: "Выбрать язык" },
      { command: "help", description: "Помощь" }
    ],
    en: [
      { command: "start", description: "Start the bot" },
      { command: "fact", description: "Space fact" },
      { command: "language", description: "Choose language" },
      { command: "help", description: "Help" }
    ],
    hy: [
      { command: "start", description: "Սկսել բոտը" },
      { command: "fact", description: "Փաստ տիեզերքի մասին" },
      { command: "language", description: "Ընտրել լեզուն" },
      { command: "help", description: "Օգնություն" }
    ]
  };

  for (const [language_code, list] of Object.entries(commands)) {
    try {
      await telegram("setMyCommands", { commands: list, language_code });
    } catch (error) {
      console.error("Could not set commands for", language_code, error.message);
    }
  }
}

const server = http.createServer((req, res) => {
  if (req.method === "GET" && (req.url === "/" || req.url === "/health")) {
    res.writeHead(200, { "content-type": "text/plain; charset=utf-8" });
    return res.end("SpaceSV Telegram bot is running.");
  }

  if (req.method !== "POST" || req.url !== "/telegram-webhook") {
    res.writeHead(404);
    return res.end("Not found");
  }

  if (WEBHOOK_SECRET &&
      req.headers["x-telegram-bot-api-secret-token"] !== WEBHOOK_SECRET) {
    res.writeHead(403);
    return res.end("Forbidden");
  }

  let raw = "";
  req.on("data", chunk => {
    raw += chunk;
    if (raw.length > 1_000_000) req.destroy();
  });

  req.on("end", async () => {
    try {
      const update = JSON.parse(raw || "{}");
      await handleUpdate(update);
      res.writeHead(200, { "content-type": "text/plain" });
      res.end("ok");
    } catch (error) {
      console.error("Webhook error:", error);
      if (!res.headersSent) {
        res.writeHead(500, { "content-type": "text/plain" });
        res.end("error");
      }
    }
  });
});

server.listen(PORT, "0.0.0.0", () => {
  console.log("SpaceSV Telegram bot listening on port " + PORT);
  configureCommands().catch(error => console.error("Command setup failed:", error));
});
