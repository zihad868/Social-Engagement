import httpStatus from "http-status";
import ApiError from "../../../errors/ApiErrors";
import prisma from "../../../shared/prisma";
import { IPaginationOptions } from "../../../interfaces/paginations";
import { paginationHelpers } from "../../../helpars/paginationHelper";
import { Prisma, ShareType } from "@prisma/client";
import { NotificationService } from "../Notification/notification.service";

const EARTH_RADIUS_KM = 6371;
const calculateDistance = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number => {
  const toRad = (deg: number) => (deg * Math.PI) / 180;

  // console.log("user: ", lat1, lon1);
  // console.log("Post: ", lat2, lon2);

  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;

  return EARTH_RADIUS_KM * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

const frienShare = async (
  senderId: string,
  adId: string,
  receiverId: string
) => {
  const ad = await prisma.ad.findUnique({
    where: {
      id: adId,
    },
  });

  if (!ad) {
    throw new ApiError(httpStatus.NOT_FOUND, "Ad not found");
  }

  if (ad.budget < ad.friendShare) {
    throw new ApiError(httpStatus.CONFLICT, "Insufficient budget");
  }

  if (ad.isStop === true) {
    throw new ApiError(httpStatus.CONFLICT, "Ad now stoped");
  }

  const sender = await prisma.user.findUnique({
    where: {
      id: senderId,
    },
  });

  const receiver = await prisma.user.findUnique({
    where: {
      id: receiverId,
    },
  });

  if (!sender && !receiver) {
    throw new ApiError(httpStatus.NOT_FOUND, "Sender or recever not found");
  }

  const company = await prisma.user.findUnique({
    where: {
      id: ad.userId,
    },
  });

  if (!company) {
    throw new ApiError(httpStatus.NOT_FOUND, "Company not found");
  }

  const existShare = await prisma.share.findFirst({
    where: {
      senderId: senderId,
      shareType: "FRIEND",
      adId: ad.id,
    },
  });

  if (existShare) {
    const friendShare = await prisma.$transaction(async (TX) => {
      const share = await prisma.share.create({
        data: {
          senderId: senderId,
          receiverId: receiverId || "",
          adId: adId,
          shareType: "FRIEND",
          value: ad.friendShare,
          category: ad.category,
          description: ad.description,
          companyId: ad.userId,
          companyName: company.name,
          link: `Link to single ad ${ad.id}`,
        },
      });

      const userNotification = await NotificationService.createUserNotification(
        TX,
        sender?.id || "",
        receiver?.id || "",
        sender?.name || "",
        sender?.image || "",
        "SHARE",
        "",
        ad.id,
        ad.category,
        sender?.fcmToken || ""
      );

      const companyNotification =
        await NotificationService.createCompanyNotification(
          TX,
          ad.userId,
          sender?.id || "",
          ad.id,
          `Link to specific add`,
          company.fcmToken || ""
        );

      const incrementShare = await TX.ad.update({
        where: {
          id: ad.id,
        },
        data: {
          friendShareCnt: {
            increment: 1,
          },
          shareCount: {
            increment: 1,
          },
        },
        select: {
          friendShareCnt: true,
        },
      });

      return {
        share,
        userNotification,
        companyNotification,
        incrementShare,
      };
    });

    return {
      friendShare,
    };
  }

  const friendShare = await prisma.$transaction(async (TX) => {
    const share = await TX.share.create({
      data: {
        senderId: senderId,
        receiverId: receiverId || "",
        adId: adId,
        shareType: "FRIEND",
        value: ad.friendShare,
        category: ad.category,
        description: ad.description,
        companyId: ad.userId,
        companyName: company.name,
        link: `Link to single ad ${ad.id}`,
        rewards: true,
      },
    });

    const earnCoin = await TX.user.update({
      where: {
        id: senderId,
      },
      data: {
        coin: {
          increment: ad.friendShare,
        },
      },
      select: {
        coin: true,
      },
    });

    const decrementBudget = await TX.ad.update({
      where: {
        id: ad.id,
      },
      data: {
        budget: {
          decrement: ad.friendShare,
        },
        friendShareCnt: {
          increment: 1,
        },
        shareCount: {
          increment: 1,
        },
      },
      select: {
        budget: true,
      },
    });

    const userNotification = await NotificationService.createUserNotification(
      TX,
      sender?.id || "",
      receiver?.id || "",
      sender?.name || "",
      sender?.image || "",
      "SHARE",
      "",
      ad.id,
      ad.category,
      sender?.fcmToken || ""
    );

    const companyNotification =
      await NotificationService.createCompanyNotification(
        TX,
        ad.userId,
        sender?.id || "",
        ad.id,
        `Link to specific ad ${ad.id}`,
        company.fcmToken || ""
      );

    return {
      share,
      earnCoin,
      decrementBudget,
      userNotification,
      companyNotification,
    };
  });

  return friendShare;
};

const socialShare = async (senderId: string, adId: string) => {
  const ad = await prisma.ad.findUnique({
    where: {
      id: adId,
    },
  });

  if (!ad) {
    throw new ApiError(httpStatus.NOT_FOUND, "Ad not found");
  }

  if (ad.budget < ad.friendShare) {
    throw new ApiError(httpStatus.CONFLICT, "Insufficient budget");
  }

  if (ad.isStop === true) {
    throw new ApiError(httpStatus.CONFLICT, "Ad now stoped");
  }

  const company = await prisma.user.findUnique({
    where: {
      id: ad.userId,
    },
  });

  if (!company) {
    throw new ApiError(httpStatus.NOT_FOUND, "Company not found");
  }

  const existShare = await prisma.share.findFirst({
    where: {
      senderId: senderId,
      shareType: "SOCIAL",
      adId: ad.id,
    },
  });

  if (existShare) {
    // const share = await prisma.share.create({
    //   data: {
    //     senderId: senderId,
    //     receiverId: receiverId || "",
    //     adId: adId,
    //     shareType: shareType,
    //     value: ad.friendShare,
    //     category: ad.category,
    //     description: ad.description,
    //     link: `Link to single ad ${ad.id}`,
    //   },
    // });

    // return share;

    return;
  }

  const socialShare = await prisma.$transaction(async (TX) => {
    const share = await TX.share.create({
      data: {
        senderId: senderId,
        adId: adId,
        shareType: "SOCIAL",
        value: ad.socialShare,
        category: ad.category,
        description: ad.description,
        companyId: ad.userId,
        companyName: company.name,
        link: `Link to single ad ${ad.id}`,
        rewards: true,
      },
    });

    const earnCoin = await TX.user.update({
      where: {
        id: senderId,
      },
      data: {
        coin: {
          increment: ad.socialShare,
        },
      },
      select: {
        coin: true,
      },
    });

    const decrementBudget = await TX.ad.update({
      where: {
        id: ad.id,
      },
      data: {
        budget: {
          decrement: ad.socialShare,
        },
        friendShareCnt: {
          increment: 1,
        },
        shareCount: {
          increment: 1,
        },
      },
      select: {
        budget: true,
      },
    });

    return {
      share,
      earnCoin,
      decrementBudget,
    };
  });

  return socialShare;
};

const LocationRedeem = async (
  senderId: string,
  adId: string,
  givenLocation: string[]
) => {
  const ad = await prisma.ad.findUnique({
    where: {
      id: adId,
    },
  });

  if (!ad) {
    throw new ApiError(httpStatus.NOT_FOUND, "Ad not found");
  }

  if (ad.budget < ad.friendShare) {
    throw new ApiError(httpStatus.CONFLICT, "Insufficient budget");
  }

  if (ad.isStop === true) {
    throw new ApiError(httpStatus.CONFLICT, "Ad now stoped");
  }

  const user = await prisma.user.findUnique({
    where: {
      id: senderId,
    },
  });

  // if (!user?.location) {
  //   throw new ApiError(httpStatus.NOT_FOUND, "Please setup your location");
  // }

  const company = await prisma.user.findUnique({
    where: {
      id: ad.userId,
    },
  });

  if (!company) {
    throw new ApiError(httpStatus.NOT_FOUND, "Company not found");
  }

  const existShare = await prisma.share.findFirst({
    where: {
      senderId: senderId,
      shareType: "LOCATION",
      adId: ad.id,
    },
  });

  if (existShare) {
    // const share = await prisma.share.create({
    //   data: {
    //     senderId: senderId,
    //     receiverId: receiverId || "",
    //     adId: adId,
    //     shareType: shareType,
    //     value: ad.friendShare,
    //     category: ad.category,
    //     description: ad.description,
    //     link: `Link to single ad ${ad.id}`,
    //   },
    // });

    // return share;

    return ad;
  }

  if (
    Array.isArray(ad.location) &&
    ad.location.length === 2 &&
    Array.isArray(givenLocation) &&
    givenLocation.length === 2
  ) {
    const [adLatRaw, adLngRaw] = ad.location as [
      string | number,
      string | number
    ];
    const [userLatRaw, userLngRaw] = givenLocation as [
      string | number,
      string | number
    ];

    // Convert safely to number
    const adLat = Number(adLatRaw);
    const adLng = Number(adLngRaw);
    const userLat = Number(userLatRaw);
    const userLng = Number(userLngRaw);

    const distance = calculateDistance(userLat, userLng, adLat, adLng);

    if (distance <= 80) {
      const redeem = await prisma.$transaction(async (TX) => {
        const share = await TX.share.create({
          data: {
            senderId: senderId,
            adId: adId,
            shareType: "LOCATION",
            value: ad.socialShare,
            category: ad.category,
            description: ad.description,
            companyId: ad.userId,
            link: `Link to single ad ${ad.id}`,
            rewards: true,
          },
        });

        const earnCoin = await TX.user.update({
          where: {
            id: senderId,
          },
          data: {
            coin: {
              increment: ad.checkLocation,
            },
          },
          select: {
            coin: true,
          },
        });

        const decrementBudget = await TX.ad.update({
          where: {
            id: ad.id,
          },
          data: {
            budget: {
              decrement: ad.checkLocation,
            },
            checkLocationCnt: {
              increment: 1,
            },
            shareCount: {
              increment: 1,
            },
          },
          select: {
            budget: true,
          },
        });

        return {
          share,
          earnCoin,
          decrementBudget,
        };
      });

      return redeem;
    } else {
      throw new ApiError(
        httpStatus.NOT_FOUND,
        "Your location is outside the required range"
      );
    }
  } else {
    throw new ApiError(httpStatus.CONFLICT, "Invalid location data");
  }
};

export const ShareService = { frienShare, socialShare, LocationRedeem };
