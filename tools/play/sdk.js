// Offline stand-in for the Yandex Games SDK. The save lives in localStorage, there are no ads,
// and a rewarded ad pays out at once.
window.YaGames = {
  init: async () => ({
    environment: { i18n: { lang: "en" } },
    features: {},
    getPlayer: async () => ({
      isAuthorized: () => true,
      getUniqueID: () => "local-player",
      signature: "",
      getData: async () => JSON.parse(localStorage.save ?? "{}"),
      setData: async (data) => {
        localStorage.save = JSON.stringify(data);
        return true;
      },
    }),
    getPayments: async () => {
      throw new Error("no payments offline");
    },
    getLeaderboards: async () => ({ setLeaderboardScore() {} }),
    adv: {
      showFullscreenAdv: ({ callbacks }) => callbacks?.onClose?.(false),
      showRewardedVideo: ({ callbacks }) => {
        callbacks?.onRewarded?.();
        callbacks?.onClose?.();
      },
    },
  }),
};
