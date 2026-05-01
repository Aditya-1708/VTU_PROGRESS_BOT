const axios = require("axios");
require("dotenv").config();

const lectureIds = [
   5484, 5492, 5497, 5505, 5510, 5527, 5532, 5537, 5542, 5546, 5557,
  5564, 5575, 5582, 5589, 5605, 5610, 5615, 5622, 5625, 5632, 5635, 5638, 5645,
  5651, 5668, 5675, 5679, 5682, 5687, 5695, 5701, 5706, 5709, 5714, 5725, 5731,
  5738, 5753, 5760, 5770, 5774, 5778, 5793, 5797,
];
//5376, 5380, 5382, 5386, 5391, 5396, 5399, 5403, 5407, 5411, 5417, 5424, 5453, 5458, 5475

const BASE_URL =
  "https://online.vtu.ac.in/api/v1/student/my-courses/1-programming-in-java/lectures";

// ⏱ delay helper
const delay = (ms) => new Promise((res) => setTimeout(res, ms));

// ⚠️ fallback duration (if API doesn't give one)
const DEFAULT_TOTAL = 1800; // 30 min

async function completeLecture(lectureId) {
  let attempts = 1;
  let lastPercent = -1;
  let sameCount = 0;

  // you can tweak this if you later fetch real durations
  const totalDuration = DEFAULT_TOTAL;

  while (true) {
    try {
      const currentTime = Math.min(attempts * 30, totalDuration);

      const res = await axios.post(
        `${BASE_URL}/${lectureId}/progress`,
        {
          current_time_seconds: currentTime,
          seconds_just_watched: 30,
          total_duration_seconds: totalDuration,
        },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${process.env.ACCESS_TOKEN}`,
            Cookie: `access_token=${process.env.ACCESS_TOKEN}; refresh_token=${process.env.REFRESH_TOKEN}`,
          },
        }
      );

      const percent = res.data?.data?.percent;
      const completed = res.data?.data?.is_completed;

      console.log(
        `Lecture ${lectureId}: ${percent}% (time=${currentTime}s)`
      );

      // ✅ completed
      if (completed === true || percent === 100) {
        console.log(`✅ Completed ${lectureId}`);
        break;
      }

      // ❗ invalid response
      if (percent == null) {
        console.log(`⚠️ No percent → skipping ${lectureId}`);
        break;
      }

      // 🔁 stuck detection
      if (percent === lastPercent) {
        sameCount++;
      } else {
        sameCount = 1;
        lastPercent = percent;
      }

      if (sameCount >= 4) {
        console.log(`⏭️ Skipping ${lectureId} (stuck at ${percent}%)`);
        break;
      }

      attempts++;

    } catch (err) {
      console.error(
        `Error ${lectureId}:`,
        err.response?.data || err.message
      );
    }

    await delay(1000); // simulate playback speed
  }
}

async function runAll() {
  for (const id of lectureIds) {
    console.log(`\n▶ Starting Lecture ${id}`);
    await completeLecture(id);

    // small gap between lectures (important)
    await delay(1500);
  }

  console.log("\n🎉 ALL DONE");
}

runAll();