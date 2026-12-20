function scoreApp() {
  const WHITE = "#ffffff";
  const PALETTE = [
    WHITE,
    "#e74c3c",
    "#e67e22",
    "#f1c40f",
    "#2ecc71",
    "#1abc9c",
    "#3498db",
    "#9b59b6",
    "#e84393",
  ];
  const START = { 3: 1400, 4: 1300, 5: 1200, 6: 1100, 7: 1000, 8: 900 };
  return {
    PALETTE,
    screen: "setup",
    draft: [
      { id: 0, name: "", color: WHITE },
      { id: 1, name: "", color: WHITE },
      { id: 2, name: "", color: WHITE },
    ],
    _id: 3,
    paletteFor: null,
    players: [],
    leader: -1,
    cur: -1,
    amount: "",
    selectedKey: "self",
    resetArmed: false,
    endArmed: false,
    _rt: null,
    _et: null,

    get canStart() {
      return this.draft.length >= 3;
    },

    get sorted() {
      return this.players
        .map((p, i) => ({ p, i }))
        .sort((a, b) => b.p.money - a.p.money);
    },

    get options() {
      if (this.cur < 0) return [];
      const p = this.players;
      const opts = [
        {
          key: "self",
          label: p[this.cur].name,
          detail: "Full amount",
          color: p[this.cur].color,
          money: p[this.cur].money,
          mode: "self",
        },
      ];
      p.forEach((pl, i) => {
        if (i === this.cur) return;
        opts.push({
          key: "pair-" + i,
          label: pl.name,
          detail: "Split 50/50",
          color: pl.color,
          money: pl.money,
          mode: "pair",
          partner: i,
        });
      });
      opts.push({
        key: "all",
        label: "Everyone",
        detail: "Split " + p.length + " ways",
        color: null,
        mode: "all",
      });
      return opts;
    },

    fmt(v) {
      return (Math.round(v * 100) / 100).toString();
    },

    addPlayer() {
      if (this.draft.length >= 8) return;
      this.draft.push({ id: this._id++, name: "", color: WHITE });
    },

    removePlayer(id) {
      if (this.draft.length <= 3) return;
      const i = this.draft.findIndex((p) => p.id === id);
      if (i < 0) return;
      this.draft.splice(i, 1);
      if (this.paletteFor === id) this.paletteFor = null;
    },

    openPalette(id) {
      this.paletteFor = this.paletteFor === id ? null : id;
    },

    pickColor(c) {
      if (this.paletteFor === null) return;
      const p = this.draft.find((p) => p.id === this.paletteFor);
      if (p) p.color = c;
      this.paletteFor = null;
    },

    usedByOther(c) {
      if (this.paletteFor === null || c === WHITE) return false;
      return this.draft.some((p) => p.id !== this.paletteFor && p.color === c);
    },

    start() {
      if (!this.canStart) return;
      this.players = this.draft.map((p, i) => ({
        name: (p.name || "").trim() || "Player " + (i + 1),
        money: START[this.draft.length],
        color: p.color,
      }));
      this.leader = Math.floor(Math.random() * this.players.length);
      this.screen = "game";
    },

    freshDraft() {
      return [0, 1, 2].map(() => ({ id: this._id++, name: "", color: WHITE }));
    },

    askReset() {
      clearTimeout(this._rt);
      if (this.resetArmed) {
        this.resetArmed = false;
        this.draft = this.freshDraft();
        this.paletteFor = null;
      } else {
        this.resetArmed = true;
        this._rt = setTimeout(() => (this.resetArmed = false), 2500);
      }
    },

    askEnd() {
      clearTimeout(this._et);
      if (this.endArmed) {
        this.endArmed = false;
        this.screen = "setup";
      } else {
        this.endArmed = true;
        this._et = setTimeout(() => (this.endArmed = false), 2500);
      }
    },

    openDeduct(i) {
      this.cur = i;
      this.amount = "";
      this.selectedKey = "self";
      this.screen = "deduct";
    },

    pick(opt) {
      this.selectedKey = opt.key;
    },

    confirmDeduct() {
      const a = parseFloat(this.amount);
      if (!(a > 0)) return;
      const opt = this.options.find((o) => o.key === this.selectedKey);
      if (!opt) return;

      let parts;
      if (opt.mode === "self") parts = [this.cur];
      else if (opt.mode === "all") parts = this.players.map((_, i) => i);
      else parts = [this.cur, opt.partner];

      const share = a / parts.length;
      parts.forEach((i) => (this.players[i].money -= share));

      this.leader = this.cur;
      this.screen = "game";
    },
  };
}
