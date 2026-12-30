const admin = require("firebase-admin");

const serviceAccount = require("./serviceAccountKey.json");

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

const db = admin.firestore();

async function createAdmin() {

  try {

    await db.collection("admin")
    .doc("credentials")
    .set({
      username: "admin",
      password: "nova@admin",
      createdAt: new Date()
    });

    console.log("✅ Admin Created");

  } catch (err) {

    console.log(err);

  }

}

createAdmin();