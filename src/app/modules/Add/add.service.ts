import httpStatus from "http-status";
import ApiError from "../../../errors/ApiErrors";
import prisma from "../../../shared/prisma";
import { IPaginationOptions } from "../../../interfaces/paginations";
import { paginationHelpers } from "../../../helpars/paginationHelper";
import { IAdd } from "./add.interface";
import { Prisma } from "@prisma/client";
import { getLocationNameFromCoordinates } from "../../../helpars/speficLocation/location";

const createAdd = async (userId: string, add: IAdd) => {
  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },
  });

  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, "User not found");
  }

  if (user?.role !== "COMPANY") {
    throw new ApiError(httpStatus.CONFLICT, "Only compamy crate ads");
  }

  let locationName: string | null = null;

  if (add.location && add.location.length === 2) {
    const lat = Number(add.location[0]);
    const lng = Number(add.location[1]);

    if (!isNaN(lat) && !isNaN(lng)) {
      locationName = await getLocationNameFromCoordinates(lat, lng);
    }
  }

  const addCreate = await prisma.ad.create({
    data: {
      userId: user.id,
      category: add.category,
      description: add.description,
      content: add.content,
      location: add.location,
      locationName: locationName,
      website: add.website,
      cta: add.cta,
      friendShare: add.friendShare,
      socialShare: add.socialShare,
      checkLocation: add.checkLocation,
      totalShare: add.friendShare + add.socialShare + add.checkLocation,
      storePurchase: add.storePurchase,
      budget: add.budget,
      startDate: add.startDate,
      endDate: add.endDate,
      age: add.age,
    },
  });

  return {
    addCreate,
  };
};

const updateAdd = async (
  userId: string,
  addId: string,
  payload: Partial<IAdd>
) => {
  // Verify user exists
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, "User not found");
  }

  if (user.role !== "COMPANY") {
    throw new ApiError(httpStatus.FORBIDDEN, "Only company can update ads");
  }

  // Verify ad exists
  const existingAdd = await prisma.ad.findUnique({
    where: { id: addId },
  });

  if (!existingAdd) {
    throw new ApiError(httpStatus.NOT_FOUND, "Add not found");
  }

  // Verify ownership
  if (existingAdd.userId !== userId) {
    throw new ApiError(
      httpStatus.FORBIDDEN,
      "You can only update your own ads"
    );
  }

  // Update the add record
  const updatedAdd = await prisma.ad.update({
    where: { id: addId },
    data: payload,
  });

  return updatedAdd;
};

const getSingleAd = async (userId: string, addId: string) => {
  const ad = await prisma.ad.findUnique({
    where: { id: addId },
    select: {
      id: true,
      category: true,
      description: true,
      content: true,
      location: true,
      website: true,
      cta: true,
      friendShare: true,
      socialShare: true,
      checkLocation: true,
      storePurchase: true,
      budget: true,
      startDate: true,
      endDate: true,
      age: true,
      likeCount: true,
      commentCount: true,
      shareCount: true,
      viewCount: true,
      friendShareCnt: true,
      socialShareCnt: true,
      checkLocationCnt: true,
      isStop: true,
      user: {
        select: {
          name: true,
          image: true,
        },
      },
    },
  });

  const frientShare = await prisma.share.findFirst({
    where: {
      senderId: userId,
      adId: addId,
      shareType: "FRIEND",
      rewards: true,
    },
  });

  const socialShare = await prisma.share.findFirst({
    where: {
      senderId: userId,
      adId: addId,
      shareType: "SOCIAL",
      rewards: true,
    },
  });

  const redeem = await prisma.share.findFirst({
    where: {
      senderId: userId,
      adId: addId,
      shareType: "LOCATION",
      rewards: true,
    },
  });

  if (!ad) {
    throw new ApiError(httpStatus.NOT_FOUND, "Add not found");
  }

  await prisma.ad.update({
    where: {
      id: ad.id,
    },
    data: {
      viewCount: {
        increment: 1,
      },
    },
  });

  return {
    ad,
    isFriendShare: !!frientShare,
    isSocialShare: !!socialShare,
    isRedeem: !!redeem,
  };
};

// const getAdLikes = async (userId: string, adId: string) => {
//   const totalLikes = await prisma.like.findMany({
//     where: {
//       adId: adId,
//     },
//     select: {
//       user: {
//         select: {
//           id: true,
//           name: true,
//           image: true,
//         },
//       },
//     },
//   });

//   const likes = totalLikes.map((like) => ({
//     id: like.user.id,
//     name: like.user.name,
//     image: like.user.image,
//   }));

//   const pendingReq = await prisma.friend.findMany({
//     where: {
//       user1Id: userId,
//       status: "PENDING",
//     },
//     select: {
//       id: true,
//       user2: {
//         select: {
//           id: true,
//           name: true,
//           email: true,
//           image: true,
//         },
//       },
//     },
//   });

//   const friends = await prisma.friend.findMany({
//     where: {
//       OR: [{ user1Id: userId }, { user2Id: userId }],
//       status: "ACCEPTED",
//     },
//   });

//   return {
//     likes,
//     pendingReq,
//     friends,
//     userId,
//   };
// };

const getAdLikes = async (userId: string, adId: string) => {
  // 1️⃣ Get all users who liked the ad
  const totalLikes = await prisma.like.findMany({
    where: { adId },
    select: {
      user: {
        select: {
          id: true,
          name: true,
          image: true,
        },
      },
    },
  });

  const likes = totalLikes.map((like) => ({
    id: like.user.id,
    name: like.user.name,
    image: like.user.image,
    status: null, // will determine next
    friendRecordId: null, // for pending friends
  }));

  // 2️⃣ Get pending friend requests sent by current user
  const pendingReq = await prisma.friend.findMany({
    where: {
      user1Id: userId,
      status: "PENDING",
    },
    select: {
      id: true, // Friend record ID
      user2Id: true, // Pending friend user ID
    },
  });

  // Convert to map for quick lookup
  const pendingMap = new Map(pendingReq.map((p) => [p.user2Id, p.id]));

  // 3️⃣ Get all friends
  const friends = await prisma.friend.findMany({
    where: {
      OR: [{ user1Id: userId }, { user2Id: userId }],
      status: "ACCEPTED",
    },
  });
  const friendIds = friends.map((f) =>
    f.user1Id === userId ? f.user2Id : f.user1Id
  );

  // 4️⃣ Merge info for frontend buttons
  const finalLikes = likes.map((like) => {
    if (friendIds.includes(like.id)) return { ...like, status: "FRIEND" };
    if (pendingMap.has(like.id))
      return {
        ...like,
        status: "PENDING",
        friendRecordId: pendingMap.get(like.id),
      };
    if (like.id === userId) return { ...like, status: "ME" };
    return { ...like, status: "ADD" };
  });

  return {
    success: true,
    message: "Retrieved ad likes successfully",
    data: {
      totalLikes: finalLikes.length,
      likes: finalLikes,
    },
  };
};

const getAdComments = async (adId: string) => {
  const comments = await prisma.comments.findMany({
    where: {
      adId: adId,
    },
    select: {
      comments: true,
      user: {
        select: {
          name: true,
          image: true,
        },
      },
    },
  });

  return {
    comments,
  };
};

// const getUserAds = async (
//   userId: string,
//   filters: {
//     search?: string;
//     category?: string;
//     location?: string;
//   },
//   options: IPaginationOptions
// ) => {
//   const { search, category, location } = filters;
//   const { page, skip, limit } = paginationHelpers.calculatePagination(options);

//   const user = await prisma.user.findUnique({
//     where: {
//       id: userId,
//     },
//   });

//   if (!user) {
//     throw new ApiError(httpStatus.NOT_FOUND, "User not found");
//   }

//   const andConditions: Prisma.AdWhereInput[] = [
//     { isDeleted: false, isStop: false },
//   ];

//   // 🔍 Search by name or description
//   if (search) {
//     andConditions.push({
//       OR: ["type", "description"].map((field) => ({
//         [field]: {
//           contains: search,
//           mode: "insensitive",
//         },
//       })),
//     });
//   }

//   // 📂 Filter by Category
//   if (category) {
//     andConditions.push({
//       category: category,
//     });
//   }

//   // location filter
//   console.log("user lat long", user.location);
//   console.log("loacation", location);

//   const whereConditions: Prisma.AdWhereInput = {
//     AND: andConditions,
//   };

//   const products = await prisma.ad.findMany({
//     where: whereConditions,
//     skip,
//     take: limit,
//     orderBy: { createdAt: "desc" },
//   });

//   const total = await prisma.ad.count({ where: whereConditions });

//   return {
//     meta: { page, limit, total },
//     data: products,
//   };
// };

// 🌍 Constants
const EARTH_RADIUS_KM = 6371; // Earth radius in kilometers
const LOCATION_RANGES_KM: Record<string, number> = {
  Nearby: 700,
  Argosaronic: 1600,
  NorthAegean: 2700,
};

// 📏 Calculate distance between two coordinates (Haversine formula)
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

// 🎯 Normalize location to [lat, lon] as numbers
const normalizeLocation = (location: unknown): [number, number] => {
  if (!Array.isArray(location) || location.length !== 2) {
    throw new Error("Invalid location format");
  }
  const lat = Number(location[0]);
  const lon = Number(location[1]);
  if (isNaN(lat) || isNaN(lon)) {
    throw new Error("Invalid coordinates: must be numbers");
  }
  return [lat, lon]; // swap to lat-lon order
};

// 📌 Filter ads by location & range
const filterAdsByLocation = (
  ads: any[],
  userLocation: [number, number],
  locationFilter: string
): any[] => {
  const maxDistance = LOCATION_RANGES_KM[locationFilter] || 0;
  if (!maxDistance) return ads;

  const [userLat, userLon] = userLocation;

  return ads.filter((ad) => {
    if (!Array.isArray(ad.location) || ad.location.length !== 2) return false;

    const [adLat, adLon] = ad.location.map(Number);
    const distance = calculateDistance(userLat, userLon, adLat, adLon);

    console.log("distance: ", distance);

    return distance <= maxDistance;
  });
};

// 🚀 Main Function
const getUserAds = async (
  userId: string,
  filters: { search?: string; category?: string; location?: string },
  options: IPaginationOptions
) => {
  const { search, category, location } = filters;
  const { page, skip, limit } = paginationHelpers.calculatePagination(options);

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new ApiError(httpStatus.NOT_FOUND, "User not found");

  const andConditions: Prisma.AdWhereInput[] = [
    {
      startDate: { lte: new Date() }, // already started
      endDate: { gte: new Date() }, // not yet ended
      isDeleted: false,
      isStop: false,
    },
  ];

  if (search) {
    andConditions.push({
      OR: ["description"].map((field) => ({
        [field]: {
          contains: search,
          mode: "insensitive",
        },
      })),
    });
  }

  if (category) {
    andConditions.push({ category });
  }

  const whereConditions: Prisma.AdWhereInput = { AND: andConditions };

  let ads = await prisma.ad.findMany({
    where: whereConditions,
    select: {
      id: true,
      userId: true,
      category: true,
      description: true,
      content: true,
      location: true,
      locationName: true,
      website: true,
      cta: true,
      friendShare: true,
      socialShare: true,
      checkLocation: true,
      totalShare: true,
      storePurchase: true,
      budget: true,
      startDate: true,
      endDate: true,
      age: true,
      likeCount: true,
      commentCount: true,
      shareCount: true,
      viewCount: true,
      friendShareCnt: true,
      socialShareCnt: true,
      checkLocationCnt: true,
      createdAt: true,
      user: {
        select: {
          name: true,
          image: true,
        },
      },
      likes: {
        where: {
          userId,
        },
        select: {
          type: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  // ✅ Safe location normalization
  console.log("location: ", location);
  console.log("user location: ", user.location);
  if (location && user.location) {
    const normalizedUserLocation = normalizeLocation(user.location);
    ads = filterAdsByLocation(ads, normalizedUserLocation, location);
  }

  const total = ads.length;
  const paginatedAds = ads.slice(skip, skip + limit);

  return {
    meta: { page, limit, total },
    data: paginatedAds,
  };
};

const getCompanyAds = async (
  userId: string,
  filters: {
    search?: string;
    category?: string;
    adType?: string;
  },
  options: IPaginationOptions
) => {
  const { search, category, adType } = filters;
  const { page, skip, limit } = paginationHelpers.calculatePagination(options);

  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },
  });

  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, "User not found");
  }

  const andConditions: Prisma.AdWhereInput[] = [];

  // Running Ads
  if (!adType) {
    andConditions.push({
      startDate: { lte: new Date() },
      endDate: { gte: new Date() },
      isDeleted: false,
      // isStop: false,
      userId: user.id,
    });
  }

  // Expired Ads
  console.log(adType);
  if (adType === "expire") {
    andConditions.push({
      endDate: { lt: new Date() },
      isDeleted: false,
      isStop: false,
      userId: user.id,
    });
  }

  // Upcoming Ads
  if (adType === "upcomming") {
    andConditions.push({
      startDate: { gt: new Date() },
      isDeleted: false,
      isStop: false,
      userId: user.id,
    });
  }

  // 🔍 Search by name or description
  if (search) {
    andConditions.push({
      OR: ["description"].map((field) => ({
        [field]: {
          contains: search,
          mode: "insensitive",
        },
      })),
    });
  }

  // 📂 Filter by Category
  if (category) {
    andConditions.push({
      category: category,
    });
  }

  const whereConditions: Prisma.AdWhereInput = {
    AND: andConditions,
  };

  const products = await prisma.ad.findMany({
    where: whereConditions,
    skip,
    take: limit,
    include: {
      user: {
        select: {
          name: true,
          image: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const total = await prisma.ad.count({ where: whereConditions });

  return {
    meta: { page, limit, total },
    data: products,
  };
};

const ExpireCompanyAds = async (
  userId: string,
  filters: {
    search?: string;
    category?: string;
  },
  options: IPaginationOptions
) => {
  const { search, category } = filters;
  const { page, skip, limit } = paginationHelpers.calculatePagination(options);

  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },
  });

  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, "User not found");
  }

  const andConditions: Prisma.AdWhereInput[] = [
    {
      endDate: { lt: new Date() },
      isDeleted: false,
      isStop: false,
      userId: user.id,
    },
  ];

  // 🔍 Search by name or description
  if (search) {
    andConditions.push({
      OR: ["description"].map((field) => ({
        [field]: {
          contains: search,
          mode: "insensitive",
        },
      })),
    });
  }

  // 📂 Filter by Category
  if (category) {
    andConditions.push({
      category: category,
    });
  }

  const whereConditions: Prisma.AdWhereInput = {
    AND: andConditions,
  };

  const products = await prisma.ad.findMany({
    where: whereConditions,
    skip,
    take: limit,
    orderBy: { createdAt: "desc" },
  });

  const total = await prisma.ad.count({ where: whereConditions });

  return {
    meta: { page, limit, total },
    data: products,
  };
};

const upCommingAd = async (
  userId: string,
  filters: {
    search?: string;
    category?: string;
  },
  options: IPaginationOptions
) => {
  const { search, category } = filters;
  const { page, skip, limit } = paginationHelpers.calculatePagination(options);

  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },
  });

  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, "User not found");
  }

  const andConditions: Prisma.AdWhereInput[] = [
    {
      startDate: { gt: new Date() },
      isDeleted: false,
      isStop: false,
      userId: user.id,
    },
  ];

  // 🔍 Search by name or description
  if (search) {
    andConditions.push({
      OR: ["description"].map((field) => ({
        [field]: {
          contains: search,
          mode: "insensitive",
        },
      })),
    });
  }

  // 📂 Filter by Category
  if (category) {
    andConditions.push({
      category: category,
    });
  }

  const whereConditions: Prisma.AdWhereInput = {
    AND: andConditions,
  };

  const products = await prisma.ad.findMany({
    where: whereConditions,
    skip,
    take: limit,
    orderBy: { createdAt: "desc" },
  });

  const total = await prisma.ad.count({ where: whereConditions });

  return {
    meta: { page, limit, total },
    data: products,
  };
};

const stopAdOrRun = async (adId: string, status: boolean) => {
  const adExist = await prisma.ad.findUnique({
    where: {
      id: adId,
    },
  });

  if (!adExist) {
    throw new ApiError(httpStatus.NOT_FOUND, "Ad not found");
  }

  const adStop = await prisma.ad.update({
    where: {
      id: adExist.id,
    },
    data: {
      isStop: status,
    },
  });

  return {
    adStop,
  };
};

const deleteAd = async (adId: string) => {
  const adExist = await prisma.ad.findUnique({
    where: {
      id: adId,
    },
  });

  if (!adExist) {
    throw new ApiError(httpStatus.NOT_FOUND, "Ad not found");
  }

  const adStop = await prisma.ad.update({
    where: {
      id: adExist.id,
    },
    data: {
      isDeleted: true,
    },
  });

  return {
    adStop,
  };
};

export const AddService = {
  createAdd,
  updateAdd,
  getSingleAd,
  getAdLikes,
  getAdComments,
  getUserAds,
  getCompanyAds,
  ExpireCompanyAds,
  upCommingAd,
  stopAdOrRun,
  deleteAd,
};
