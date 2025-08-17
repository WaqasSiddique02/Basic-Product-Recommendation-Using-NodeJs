var express = require("express");
var router = express.Router();

const userRatings = {
  Alice: { Laptop: 5, Mouse: 3, Keyboard: 4, Monitor: 4, Headphones: 5 },
  Bob: { Laptop: 4, Mouse: 2, Keyboard: 3, Monitor: 5 },
  Charlie: { Keyboard: 5, Mouse: 4, Headphones: 4 },
  David: { Laptop: 2, Keyboard: 3, Monitor: 4, Smartphone: 5 },
  Eve: { Mouse: 5, Keyboard: 4, Headphones: 3, Smartphone: 4 },
  Frank: { Laptop: 3, Monitor: 2, Headphones: 5, Tablet: 4 },
  Grace: { Laptop: 4, Mouse: 5, Smartphone: 3, Tablet: 5 },
  Hannah: { Keyboard: 4, Monitor: 3, Smartphone: 5 },
  Ian: { Laptop: 5, Mouse: 4, Headphones: 2, Tablet: 3 },
  Judy: { Monitor: 5, Headphones: 4, Smartphone: 4, Tablet: 5 },
};

function cosineSimilarity(ratings1, ratings2) {
  const commonItems = Object.keys(ratings1).filter((item) => ratings2[item]);
  if (commonItems.length === 0) return 0;

  let dotProduct = 0;
  let mag1 = 0;
  let mag2 = 0;

  for (let item of commonItems) {
    const r1 = ratings1[item];
    const r2 = ratings2[item];
    dotProduct += r1 * r2;
    mag1 += r1 * r1;
    mag2 += r2 * r2;
  }
  return dotProduct / (Math.sqrt(mag1) * Math.sqrt(mag2));
}

function getRecommendations(targetUser, allRatings) {
  const scores = {};
  for (let user in allRatings) {
    if (user === targetUser) continue;
    const sim = cosineSimilarity(allRatings[targetUser], allRatings[user]);
    for (let item in allRatings[user]) {
      if (!allRatings[targetUser][item]) {
        if (!scores[item]) scores[item] = 0;
        scores[item] += allRatings[user][item] * sim;
      }
    }
  }
  return Object.entries(scores)
    .sort((a, b) => b[1] - a[1])
    .map(([item]) => item);
}

router.get("/recommend/:user", (req, res) => {
  const user = req.params.user;
  if (!userRatings[user]) return res.status(404).send("User not found");
  const result = getRecommendations(user, userRatings);
  res.json({ recommendations: result });
});

module.exports = router;
