const express = require("express");
const { Chat } = require("../models/chat");
const chatRouter = express.Router();
const { userAuth } = require("../middlewares/auth");

chatRouter.get("/chat/:targetUserId", userAuth, async (req, res) => {
  try {

    // create only 20 chats are fetched at once pagination 

    const page = parseInt(req.query.page) || 1;
    let limit = parseInt(req.query.limit) || 10;


        limit = limit > 50 ? 50 : limit; 

            const skip = (page - 1) * limit;

 
    const { targetUserId } = req.params;
    const loggedInUser = req.user;

    const chat = await Chat.findOne({
      participants: { $all: [loggedInUser._id, targetUserId] },
    }).populate({path:"messages.senderId",
        select: " firstName lastName",
    });
    if (!chat) {
      chat = new Chat({
        participants: [loggedInUser._id, targetUserId],
        messages: [],
      });
      await chat.save();
    }
    res.json(chat);

    
  } catch (error) {
    console.log("Error in getting chat", error);
  }
});


module.exports = chatRouter;