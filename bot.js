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

async function completeLecture(lectureId) {
  let lastPercent = -1;
  let sameCount = 0;
  let attempts = 0;

  while (true) {
    try {
      const res = await axios.post(
        `${BASE_URL}/${lectureId}/progress`,
        {
          current_time_seconds: 1577,
          seconds_just_watched: 1577,
          total_duration_seconds: 1577,
        },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${process.env.ACCESS_TOKEN}`,
            Cookie: `access_token=${process.env.ACCESS_TOKEN}; refresh_token=${process.env.REFRESH_TOKEN}`,
          },
        },
      );

      const percent = res.data?.data?.percent;
      const completed = res.data?.data?.is_completed;

      console.log(`Lecture ${lectureId}: ${percent}%`);

      // ❗ safety check
      if (percent == null) {
        console.log(`⚠️ No percent returned → skipping ${lectureId}`);
        break;
      }

      // ✅ completed
      if (completed === true || percent === 100) {
        console.log(`✅ Completed ${lectureId}`);
        break;
      }

      // 🔁 track same percent
      if (percent === lastPercent) {
        sameCount++;
      } else {
        sameCount = 1;
        lastPercent = percent;
      }

      // ⏭️ skip if stuck
      if (sameCount >= 3) {
        console.log(`⏭️ Skipping ${lectureId} (stuck at ${percent}%)`);
        break;
      }

      // ❌ max attempts safety
    } catch (err) {
      console.error(`Error ${lectureId}:`, err.response?.data || err.message);
    }

    await delay(1000); // ⏱ wait 1s
  }
}

async function runAll() {
  for (const id of lectureIds) {
    console.log(`\n▶ Starting Lecture ${id}`);
    await completeLecture(id);
  }

  console.log("\n🎉 ALL DONE");
}

runAll();
