import { Room } from './entities/room.entity.js';
import { RoomMedia } from './entities/room-media.entity.js';

export function haversineMeters(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const earthRadiusMeters = 6371000;
  const toRadians = (degrees: number) => (degrees * Math.PI) / 180;
  const latitudeDelta = toRadians(lat2 - lat1);
  const longitudeDelta = toRadians(lng2 - lng1);
  const first = Math.sin(latitudeDelta / 2) ** 2
    + Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2))
    * Math.sin(longitudeDelta / 2) ** 2;
  return Math.round(earthRadiusMeters * 2 * Math.atan2(Math.sqrt(first), Math.sqrt(1 - first)));
}

export function mapOwner(owner: { id: string; firstName: string; lastName: string }) {
  const name = [owner.firstName, owner.lastName].filter(Boolean).join(' ').trim();
  return { id: owner.id, name, avatarUrl: null };
}

export function mapRoomMedia(media: RoomMedia[] = []) {
  return [...media]
    .sort((left, right) => left.sortOrder - right.sortOrder)
    .map((item) => ({
      id: item.id,
      url: item.url,
      mediaType: item.mediaType,
      role: item.role,
      sortOrder: item.sortOrder,
    }));
}

export function mapRoomListItem(room: Room) {
  const cover = [...(room.media ?? [])].find((item) => item.role === 'COVER');
  const roomLat = Number(room.latitude);
  const roomLng = Number(room.longitude);
  const universityLat = Number(room.university.latitude);
  const universityLng = Number(room.university.longitude);
  return {
    id: room.id,
    title: room.title,
    pricePerMonth: room.pricePerMonth,
    coverUrl: cover?.url ?? null,
    university: { id: room.university.id, name: room.university.name },
    distanceToUniversityMeters: haversineMeters(roomLat, roomLng, universityLat, universityLng),
    availability: room.availability,
    studentFriendly: room.studentFriendly,
    owner: mapOwner(room.owner),
  };
}

export function mapRoomDetail(room: Room) {
  const roomLat = Number(room.latitude);
  const roomLng = Number(room.longitude);
  return {
    id: room.id,
    ownerId: room.ownerId,
    title: room.title,
    pricePerMonth: room.pricePerMonth,
    roomSizeSqm: room.roomSizeSqm,
    parkingFee: room.parkingFee,
    electricityRateRiel: room.electricityRateRiel,
    waterRateRiel: room.waterRateRiel,
    availableFrom: room.availableFrom,
    latitude: Number(room.latitude),
    longitude: Number(room.longitude),
    addressDetail: room.addressDetail,
    universityId: room.universityId,
    nearbyLandmark: room.nearbyLandmark,
    allowGuests: room.allowGuests,
    maxGuests: room.maxGuests,
    noisePolicy: room.noisePolicy,
    curfewTime: room.curfewTime,
    studentFriendly: room.studentFriendly,
    additionalRules: room.additionalRules,
    status: room.status,
    availability: room.availability,
    publishedAt: room.publishedAt,
    createdAt: room.createdAt,
    updatedAt: room.updatedAt,
    media: mapRoomMedia(room.media),
    university: {
      id: room.university.id,
      name: room.university.name,
      nameKh: room.university.nameKh,
      latitude: Number(room.university.latitude),
      longitude: Number(room.university.longitude),
    },
    distanceToUniversityMeters: haversineMeters(
      roomLat,
      roomLng,
      Number(room.university.latitude),
      Number(room.university.longitude),
    ),
    owner: mapOwner(room.owner),
  };
}
