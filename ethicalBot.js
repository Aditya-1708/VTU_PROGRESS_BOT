const axios = require("axios");
require("dotenv").config();

const lectureIds = [
  2333, 2339, 2343, 2350, 2355, 2362, 2366, 2370, 2374, 2380, 2386, 2390, 2392,
  2397, 2401, 2409, 2413, 2415, 2420, 2423, 2428, 2433, 2436, 2439, 2440, 2452,
  2457, 2461, 2471, 2474, 2482, 2485, 2489, 2495, 2497, 2504, 2508, 2514, 2520,
  2525, 2531, 2534, 2544, 2548, 2552, 2556, 2560, 2565, 2570, 2575, 2581, 2586,
  2591, 2596, 2602, 2610, 2614, 2621, 2627, 2633, 2637, 2641,
];

const BASE_URL =
  "https://online.vtu.ac.in/api/v1/student/my-courses/1-ethical-hacking/lectures";

// ⏱ helper delay
const delay = (ms) => new Promise((res) => setTimeout(res, ms));

// 🔥 axios instance (important headers)
const client = axios.create({
  headers: {
    "Content-Type": "application/json",
    Authorization: `Bearer ${process.env.ACCESS_TOKEN}`,
    Cookie: `access_token=${process.env.ACCESS_TOKEN}; refresh_token=${process.env.REFRESH_TOKEN}`,
    "User-Agent": "Mozilla/5.0",
    Accept: "application/json",
    Origin: "https://online.vtu.ac.in",
    Referer: "https://online.vtu.ac.in/",
  },
});

// 🔥 parse duration "HH:MM:SS mins" → seconds
function parseDuration(durationStr) {
  if (!durationStr) return 1800;
  
  const clean = durationStr.replace(" mins", "").trim();
  const parts = clean.split(":").map(Number);

  if (parts.length === 3) {
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
  }

  return 1800;
}

// 🔥 get lecture metadata (duration + completion)
async function getLecture(lectureId) {
  const res = await client.get(`${BASE_URL}/${lectureId}`);
  return res.data?.data;
}

// 🔥 complete lecture with loop
async function completeLecture(lectureId) {
  try {
    let meta = await getLecture(lectureId);

    if (!meta) {
      console.log(`⚠️ No data for ${lectureId}`);
      return;
    }

    if (meta.is_completed) {
      console.log(`✅ Already completed ${lectureId}`);
      return;
    }

    const totalSeconds = parseDuration(meta.duration);

    console.log(`⏱ Duration: ${totalSeconds}s`);

    let attempts = 0;
    let lastPercent = -1;
    let sameCount = 0;

    while (attempts < 100) {
      attempts++;

      console.log(`\n🚀 Attempt ${attempts} → forcing completion`);

      const res = await client.post(`${BASE_URL}/${lectureId}/progress`, {
        current_time_seconds: totalSeconds,
        total_duration_seconds: totalSeconds,
        seconds_just_watched: totalSeconds,
      });

      const percent = res.data?.data?.percent;
      const completed = res.data?.data?.is_completed;

      console.log(`📊 POST response: ${percent}% | completed=${completed}`);

      // ✅ if backend accepts
      if (completed === true || percent === 100) {
        console.log(`✅ Completed ${lectureId}`);
        break;
      }

      // ❗ no response
      if (percent == null) {
        console.log(`⚠️ No percent → skipping`);
        break;
      }

      // 🔁 detect no change
      if (percent === lastPercent) {
        sameCount++;
      } else {
        sameCount = 1;
        lastPercent = percent;
      }

      if (sameCount >= 3) {
        console.log(`⏭️ No progress change → stopping`);
        break;
      }

      // 🔥 IMPORTANT: re-fetch state
      await delay(800);

      meta = await getLecture(lectureId);

      console.log(
        `🔄 GET check → ${meta.progress}% | completed=${meta.is_completed}`,
      );

      if (meta.is_completed) {
        console.log(`✅ Completed via GET check`);
        break;
      }

      await delay(1000);
    }

    if (attempts >= 1000) {
      console.log(`⚠️ Max attempts reached for ${lectureId}`);
    }
  } catch (err) {
    console.error(`❌ Error ${lectureId}:`, err.response?.data || err.message);
  }
}
// 🔥 run all lectures
async function runAll() {
  for (const id of lectureIds) {
    console.log(`\n▶ Starting Lecture ${id}`);
    await completeLecture(id);

    await delay(1500); // gap between lectures
  }

  console.log("\n🎉 ALL DONE");
}

runAll();
