const { Punitives } = require("../schemas/punitives");

async function sonrakiCezaNo() {
    const son = await Punitives.findOne().sort({ No: -1 }).lean();
    return son?.No ? son.No + 1 : 1;
}

async function cezaKaydet(data) {
    const kayit = new Punitives({
        No: data.No,
        Uye: data.Uye,
        Yetkili: data.Yetkili,
        Tip: data.Tip,
        Sebep: data.Sebep,
        AtilanSure: data.AtilanSure || null,
        Tarih: data.Tarih || new Date(),
        Bitis: data.Bitis || null,
        Aktif: data.Aktif !== undefined ? data.Aktif : true
    });

    await kayit.save();
    return kayit;
}

module.exports = {
    sonrakiCezaNo,
    cezaKaydet
};
