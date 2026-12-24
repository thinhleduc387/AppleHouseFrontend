export const DEFAULT_HOME_LAYOUT = {
  rows: [
    {
      id: "row_banner",
      order: 1,
      maxHeight: 0,
      blocks: [
        {
          id: "block_banner",
          order: 1,
          type: "main_banner",
          locked: true,
          editable: {
            text: false,
            colors: false,
            backgroundImage: false,
            link: false,
          },
          config: {},
          style: {},
        },
      ],
    },
    {
      id: "row_flash_sale",
      order: 2,
      maxHeight: 0,
      blocks: [
        {
          id: "block_flash_sale",
          order: 1,
          type: "flash_sale",
          locked: true,
          editable: {
            text: false,
            colors: false,
            backgroundImage: false,
            link: false,
          },
          config: {},
          style: {},
        },
      ],
    },
    {
      id: "row_apple_watch",
      order: 3,
      maxHeight: 720,
      blocks: [
        {
          id: "block_apple_watch",
          order: 1,
          type: "hero_section",
          locked: false,
          editable: {
            text: true,
            colors: true,
            backgroundImage: true,
            link: true,
          },
          config: {
            backgroundImage:
              "https://www.apple.com/v/home/ce/images/heroes/apple-watch-pride/hero_apple_watch_pride__ghqvc4dlapaq_medium_2x.jpg",
            link: "/apple-watch-54321",
            i18n: {
              titleKey: "appleWatchTitle",
              descriptionKey: "appleWatchDescription",
              buttonKey: "learnMore",
            },
            textOverride: {
              vi: {
                title: "",
                description: "",
                buttonText: "",
              },
              en: {
                title: "",
                description: "",
                buttonText: "",
              },
            },
          },
          style: {
            titleColor: "#000000",
            descriptionColor: "#000000",
            buttonBgColor: "#2563eb",
            buttonTextColor: "#ffffff",
            align: "center",
            sectionBgColor: "#f3f4f6",
            customClassName: "text-center py-8 px-4",
          },
        },
      ],
    },
    {
      id: "row_iphone",
      order: 4,
      maxHeight: 720,
      blocks: [
        {
          id: "block_iphone",
          order: 1,
          type: "hero_section",
          locked: false,
          editable: {
            text: true,
            colors: true,
            backgroundImage: true,
            link: true,
          },
          config: {
            backgroundImage:
              "https://www.apple.com/vn/home/images/heroes/iphone-family/hero_iphone_family__fuz5j2v5xx6y_medium_2x.jpg",
            link: "/iphone-12345",
            i18n: {
              titleKey: "iphoneTitle",
              descriptionKey: "iphoneDescription",
              buttonKey: "learnMore",
            },
            textOverride: {
              vi: {
                title: "",
                description: "",
                buttonText: "",
              },
              en: {
                title: "",
                description: "",
                buttonText: "",
              },
            },
          },
          style: {
            titleColor: "#000000",
            descriptionColor: "#000000",
            buttonBgColor: "#2563eb",
            buttonTextColor: "#ffffff",
            align: "center",
            sectionBgColor: "#f3f4f6",
            customClassName: "text-center py-8 px-4",
          },
        },
      ],
    },
    {
      id: "row_mothers_day",
      order: 5,
      maxHeight: 720,
      blocks: [
        {
          id: "block_mothers_day",
          order: 1,
          type: "hero_section",
          locked: false,
          editable: {
            text: true,
            colors: true,
            backgroundImage: true,
            link: true,
          },
          config: {
            backgroundImage:
              "https://www.apple.com/v/home/ce/images/heroes/mothers-day-2025/hero_md25__ca4cocy2qlv6_medium_2x.png",
            link: "/phu-kien-11223",
            i18n: {
              titleKey: "mothersDayTitle",
              descriptionKey: "mothersDayDescription",
              buttonKey: "learnMore",
            },
            textOverride: {
              vi: {
                title: "",
                description: "",
                buttonText: "",
              },
              en: {
                title: "",
                description: "",
                buttonText: "",
              },
            },
          },
          style: {
            titleColor: "#ffffff",
            descriptionColor: "#ffffff",
            buttonBgColor: "#2563eb",
            buttonTextColor: "#ffffff",
            align: "center",
            sectionBgColor: "#000000",
            customClassName: "text-center py-8 px-4 bg-black",
          },
        },
      ],
    },
    {
      id: "row_featured_cards",
      order: 6,
      maxHeight: 640,
      blocks: [
        {
          id: "block_ipad_air",
          order: 1,
          type: "card_section",
          locked: false,
          editable: {
            text: true,
            colors: true,
            backgroundImage: true,
            link: true,
          },
          config: {
            backgroundImage:
              "https://www.apple.com/v/home/ce/images/promos/ipad-air/promo_ipad_air__bfbxzvw65c02_large.jpg",
            link: "/ipad-98765",
            position: "start",
            i18n: {
              titleKey: "ipadAirTitle",
              descriptionKey: "ipadAirDescription",
              buttonKey: "shop",
            },
            textOverride: {
              vi: {
                title: "",
                description: "",
                buttonText: "",
              },
              en: {
                title: "",
                description: "",
                buttonText: "",
              },
            },
          },
          style: {
            titleColor: "#000000",
            descriptionColor: "#000000",
            buttonBgColor: "#1d4ed8",
            buttonTextColor: "#ffffff",
            align: "center",
            sectionBgColor: "#ffffff",
            customClassName: "diagonal-start",
          },
        },
        {
          id: "block_macbook_air",
          order: 2,
          type: "card_section",
          locked: false,
          editable: {
            text: true,
            colors: true,
            backgroundImage: true,
            link: true,
          },
          config: {
            backgroundImage:
              "https://www.apple.com/v/home/ce/images/promos/macbook-air/promo_macbook_air_avail__e8ksaudoisey_large.jpg",
            link: "/mac-67890",
            position: "middle",
            i18n: {
              titleKey: "macBookAirTitle",
              descriptionKey: "macBookAirDescription",
              buttonKey: "learnMore",
            },
            textOverride: {
              vi: {
                title: "",
                description: "",
                buttonText: "",
              },
              en: {
                title: "",
                description: "",
                buttonText: "",
              },
            },
          },
          style: {
            titleColor: "#000000",
            descriptionColor: "#000000",
            buttonBgColor: "#1d4ed8",
            buttonTextColor: "#ffffff",
            align: "center",
            sectionBgColor: "#ffffff",
            customClassName: "diagonal-middle",
          },
        },
        {
          id: "block_ipad_pro",
          order: 3,
          type: "card_section",
          locked: false,
          editable: {
            text: true,
            colors: true,
            backgroundImage: true,
            link: true,
          },
          config: {
            backgroundImage:
              "https://www.apple.com/v/home/ce/images/promos/ipad-pro/promo_ipadpro_avail__s271j89g8kii_large.jpg",
            link: "/ipad-98765",
            position: "middle",
            i18n: {
              titleKey: "ipadProTitle",
              descriptionKey: "ipadProDescription",
              buttonKey: "learnMore",
            },
            textOverride: {
              vi: {
                title: "",
                description: "",
                buttonText: "",
              },
              en: {
                title: "",
                description: "",
                buttonText: "",
              },
            },
          },
          style: {
            titleColor: "#ffffff",
            descriptionColor: "#ffffff",
            buttonBgColor: "#1d4ed8",
            buttonTextColor: "#ffffff",
            align: "center",
            sectionBgColor: "#000000",
            customClassName: "diagonal-middle",
          },
        },
        {
          id: "block_airpods_4",
          order: 4,
          type: "card_section",
          locked: false,
          editable: {
            text: true,
            colors: true,
            backgroundImage: true,
            link: true,
          },
          config: {
            backgroundImage:
              "https://www.apple.com/v/home/ce/images/promos/airpods-4/promo_airpods_4_avail__bl22kvpg6ez6_large.jpg",
            link: "/phu-kien-11223",
            position: "end",
            i18n: {
              titleKey: "airPods4Title",
              descriptionKey: "airPods4Description",
              buttonKey: "learnMore",
            },
            textOverride: {
              vi: {
                title: "",
                description: "",
                buttonText: "",
              },
              en: {
                title: "",
                description: "",
                buttonText: "",
              },
            },
          },
          style: {
            titleColor: "#ffffff",
            descriptionColor: "#ffffff",
            buttonBgColor: "#1d4ed8",
            buttonTextColor: "#ffffff",
            align: "center",
            sectionBgColor: "#000000",
            customClassName: "diagonal-end",
          },
        },
      ],
    },
  ],
};
