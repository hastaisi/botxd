const { EmbedBuilder } = require("discord.js");

function createEmbed(color, title, description) {
  return new EmbedBuilder()
    .setColor(color)
    .setTitle(title)
    .setDescription(description)
    .setTimestamp();
}

function errorAuto(message, text) {
  return message.channel.send({
    embeds: [createEmbed("Red", "Hata", text)]
  });
}

function successAuto(message, text) {
  return message.channel.send({
    embeds: [createEmbed("Green", " ", text)]
  });
}

function warnAuto(message, text) {
  return message.channel.send({
    embeds: [createEmbed("Yellow", "Uyarı", text)]
  });
}

function errorStay(message, text) {
  return errorAuto(message, text);
}

function successStay(message, text) {
  return successAuto(message, text);
}

function warnStay(message, text) {
  return warnAuto(message, text);
}

module.exports = {
  createEmbed,
  errorAuto,
  successAuto,
  warnAuto,
  errorStay,
  successStay,
  warnStay
};
