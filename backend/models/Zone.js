// Zone model — auto-seeds NSHM zones if empty
const mongoose = require("mongoose");

const zoneSchema = new mongoose.Schema({
  name:      { type: String, required: true },
  lat:       { type: Number, required: true },
  lng:       { type: Number, required: true },
  radius:    { type: Number, default: 220 },   // metres
  score:     { type: Number, default: 50 },    // 0-100
  level:     { type: String, enum: ["safe","moderate","danger"], default: "moderate" },
  reason:    { type: String, default: "" },
  reports:   { type: Number, default: 0 },
  updatedAt: { type: Date, default: Date.now },
});

zoneSchema.statics.seed = async function () {
  const count = await this.countDocuments();
  if (count > 0) return;
  await this.insertMany([
    { name:"NSHM Main Gate",        lat:23.5204, lng:87.3119, score:25, level:"safe",     reason:"Security guard, well-lit, CCTV"         },
    { name:"Hostel Road",           lat:23.5198, lng:87.3105, score:45, level:"moderate", reason:"Poor lighting after 9 PM"               },
    { name:"Market Area",           lat:23.5215, lng:87.3142, score:50, level:"moderate", reason:"Crowded day, isolated at night"          },
    { name:"Durgapur Station Road", lat:23.5187, lng:87.3088, score:60, level:"moderate", reason:"High traffic, incidents reported"        },
    { name:"Dark Side Streets",     lat:23.5193, lng:87.3132, score:70, level:"danger",   reason:"No CCTV, harassment incidents reported"  },
    { name:"Industrial Stretch",    lat:23.5231, lng:87.3158, score:75, level:"danger",   reason:"Isolated, minimal pedestrian activity"  },
    { name:"Isolated Bypass",       lat:23.5172, lng:87.3065, score:80, level:"danger",   reason:"Critical — avoid after dark"            },
  ]);
  console.log("✅ NSHM zones seeded");
};

module.exports = mongoose.model("Zone", zoneSchema);
