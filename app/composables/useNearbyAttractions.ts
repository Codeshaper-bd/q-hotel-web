import type { HotelLocation, NearbyAttraction } from "~/types/location";

export const useNearbyAttractions = () => {
  /**
   * Static showcase content (CMS-ready shape). Coordinates mark each
   * landmark's location; displayed distances are concise, approximate road
   * distances from the hotel for guest-facing wayfinding. Card images are
   * best-fit placeholders until dedicated location photography lands.
   */
  const hotel: HotelLocation = {
    name: "Q Dhaka",
    address: "Block A, Swadesh Purbachal Express, Swarnili Abason, Plot C-11, Road Swadesh Avenue, Dhaka 1229",
    coordinates: [23.8375278, 90.4576389],
    directionsUrl: "https://www.google.com/maps/dir/?api=1&origin=Hazrat+Shahjalal+International+Airport&destination=23.8375278%2C90.4576389&travelmode=driving",
    airportRoute: {
      originName: "Hazrat Shahjalal International Airport",
      distanceText: "Approx. 8 km by road",
      // Static route follows Airport Road to Kuril, then Purbachal Expressway.
      // Coordinates are [latitude, longitude], matching the map pin convention.
      coordinates: [
        [23.8433472, 90.3977833],
        [23.8408, 90.4032],
        [23.8374, 90.4095],
        [23.8338, 90.4148],
        [23.8295, 90.4189],
        [23.825, 90.4204],
        [23.8252, 90.4243],
        [23.8274, 90.43],
        [23.8301, 90.437],
        [23.833, 90.444],
        [23.836, 90.451],
        [23.8375278, 90.4576389],
      ],
    },
  };

  const attractions: NearbyAttraction[] = [
    {
      id: "hazrat-shahjalal-airport",
      name: "Hazrat Shahjalal International Airport (HSIA)",
      description:
        "Dhaka's primary international airport, providing convenient connectivity for domestic and international business travelers visiting the capital.",
      distanceText: "5 mi / 8 km from the hotel",
      coordinates: [23.8433472, 90.3977833],
      image: "/images/nearby/hazrat-saha-jala-airport.png",
    },
    {
      id: "international-convention-city-bashundhara",
      name: "International Convention City Bashundhara (ICCB)",
      description:
        "One of Dhaka's largest venues for major conferences, exhibitions, corporate events, trade shows, and large-scale business gatherings.",
      distanceText: "3.5 mi / 5.5 km from the hotel",
      coordinates: [23.8276, 90.42718],
      image: "/images/nearby/iccb.png",
    },
    {
      id: "bangladesh-china-friendship-conference-center",
      name: "Bangladesh-China Friendship Conference Center (BCFCC)",
      description:
        "A prominent conference and event destination in Dhaka, hosting business conferences, exhibitions, seminars, and important institutional events.",
      distanceText: "7.5 mi / 12 km from the hotel",
      coordinates: [23.76936, 90.37929],
      image: "/images/nearby/bcfcc.png",
    },
    {
      id: "mall-of-bangladesh",
      name: "Mall Of Bangladesh (Upcoming)",
      description:
        "An upcoming retail and lifestyle destination on Dhaka's 300 Feet Road, offering shopping, dining, entertainment, and premium experiences.",
      distanceText: "2.5 mi / 4 km from the hotel",
      coordinates: [23.83681, 90.48394],
      image: "/images/nearby/mall-of-bangladesh.png",
    },
    {
      id: "jamuna-future-park",
      name: "Jamuna Future Park",
      description:
        "One of Dhaka's major commercial and retail destinations, conveniently located near Bashundhara and the Purbachal Expressway corridor.",
      distanceText: "4.3 mi / 7 km from the hotel",
      coordinates: [23.8134982, 90.4240893],
      image: "/images/nearby/jamuna-future-park.png",
    },
    {
      id: "bashundhara-residential-commercial-area",
      name: "Bashundhara Residential & Commercial Area",
      description:
        "A major mixed-use district with corporate offices, educational institutions, hospitals, restaurants, retail, and business services.",
      distanceText: "4 mi / 6.5 km from the hotel",
      coordinates: [23.8255, 90.432],
      image: "/images/nearby/bashundhara-residential.png",
    },
    {
      id: "bashundhara-city-shopping-complex",
      name: "Bashundhara City Shopping Complex",
      description:
        "One of Dhaka's premier shopping and commercial destinations, featuring leading brands, retail outlets, dining, entertainment, and business facilities.",
      distanceText: "9.3 mi / 15 km from the hotel",
      coordinates: [23.7474, 90.3906],
      image: "/images/nearby/bashundhara-city-complex.png",
    },
  ];

  return { hotel, attractions };
};
