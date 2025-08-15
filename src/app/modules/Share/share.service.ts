import httpStatus from "http-status";
import ApiError from "../../../errors/ApiErrors";
import prisma from "../../../shared/prisma";
import { IPaginationOptions } from "../../../interfaces/paginations";
import { paginationHelpers } from "../../../helpars/paginationHelper";
import { Prisma, ShareType } from "@prisma/client";

const getDistanceInMeters = (
  coord1: [number, number],
  coord2: [number, number]
): number => {
  const [lat1, lon1] = coord1;
  const [lat2, lon2] = coord2;

  console.log(coord1);
  console.log(coord2);

  const R = 6371000; // Earth radius in meters
  const toRad = (deg: number) => (deg * Math.PI) / 180;

  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c; // Distance in meters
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

const LocationRedeem = async (senderId: string, adId: string) => {
  const user = await prisma.user.findUnique({
    where: {
      id: senderId,
    },
  });

  if (!user?.location) {
    throw new ApiError(httpStatus.NOT_FOUND, "Please setup your location");
  }

  const ad = await prisma.ad.findUnique({
    where: {
      id: adId,
    },
  });

  if (!ad) {
    throw new ApiError(httpStatus.NOT_FOUND, "Ad not found");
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

    console.log("Ad location: ", ad.location);
    console.log("User location: ", user.location);

    if (
      Array.isArray(ad.location) &&
      ad.location.length === 2 &&
      Array.isArray(user.location) &&
      user.location.length === 2
    ) {
      const adLocation = ad.location as [number, number];
      const userLocation = user.location as [number, number];

      const distance = getDistanceInMeters(adLocation, userLocation);

      if (distance <= 200) {
        console.log("Ad:");
        return `location match ${distance}`;
      } else {
        console.log(`Not matching location ${distance}`);
        return null; // Too far
      }
    } else {
      console.log("Invalid location data");
      return null;
    }

    return ad;
  }

  const redeem = await prisma.$transaction(async (TX) => {
    const share = await TX.share.create({
      data: {
        senderId: senderId,
        adId: adId,
        shareType: "LOCATION",
        value: ad.socialShare,
        category: ad.category,
        description: ad.description,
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
};

export const ShareService = { frienShare, socialShare, LocationRedeem };
