// Places used by the trip planner. Each entry: [name, interest, part of day, tip]
// Interests: heritage, food, nature, spiritual, adventure, shopping
export const destinations = {
  Jaipur: { state: 'Rajasthan', places: [
    ['Amber Fort', 'heritage', 'morning', 'Go at opening time to avoid the heat and the queues.'],
    ['City Palace and Jantar Mantar', 'heritage', 'morning', 'The two are next to each other, so do them together.'],
    ['Hawa Mahal and Johari Bazaar', 'shopping', 'afternoon', 'Agree on the price before you buy.'],
    ['Albert Hall Museum', 'heritage', 'afternoon', 'A good indoor stop for the hottest hours.'],
    ['Nahargarh Fort for sunset', 'nature', 'evening', 'Arrange your ride back down before you go up.'],
    ['Rajasthani thali dinner', 'food', 'evening', 'Ask for less chilli if you are not used to it.'],
    ['Block-printing workshops in Bagru', 'shopping', 'morning', 'About an hour from the city by road.'],
    ['Galtaji temple complex', 'spiritual', 'afternoon', 'Keep food out of sight: there are many monkeys.']
  ] },
  Udaipur: { state: 'Rajasthan', places: [
    ['City Palace', 'heritage', 'morning', 'Allow two to three hours.'],
    ['Jagdish Temple and the old city lanes', 'spiritual', 'morning', 'Leave shoes at the counter, not on the steps.'],
    ['Bagore ki Haveli', 'heritage', 'afternoon', 'There is usually a folk dance show in the evening.'],
    ['Boat ride on Lake Pichola', 'nature', 'evening', 'Ask for a life jacket.'],
    ['Saheliyon ki Bari', 'nature', 'afternoon', 'A shaded garden, good with children.'],
    ['Dinner near Ambrai Ghat', 'food', 'evening', 'Book ahead for a lakeside table.'],
    ['Shilpgram craft village', 'shopping', 'afternoon', 'A short auto ride west of the city.']
  ] },
  Jaisalmer: { state: 'Rajasthan', places: [
    ['Jaisalmer Fort', 'heritage', 'morning', 'People still live inside, so keep noise low.'],
    ['Patwon ki Haveli', 'heritage', 'morning', 'Look for the carved balconies.'],
    ['Gadisar Lake', 'nature', 'morning', 'Best light is early.'],
    ['Bada Bagh cenotaphs', 'heritage', 'afternoon', 'Carry water, there is little shade.'],
    ['Sam sand dunes at sunset', 'adventure', 'evening', 'Desert nights get cold in winter: take a warm layer.'],
    ['Dal baati churma dinner', 'food', 'evening', '']
  ] },
  Goa: { state: 'Goa', places: [
    ['Basilica of Bom Jesus, Old Goa', 'heritage', 'morning', 'Cover shoulders and knees.'],
    ['Fontainhas, Panjim', 'heritage', 'morning', 'People live here: ask before photographing homes.'],
    ['Palolem beach', 'nature', 'afternoon', 'Swim only where lifeguards are on duty.'],
    ['Fort Aguada', 'heritage', 'afternoon', ''],
    ['Spice plantation visit near Ponda', 'nature', 'morning', 'Wear closed shoes.'],
    ['Goan fish curry at a local taverna', 'food', 'evening', 'Book a licensed taxi back if you drink.'],
    ['Anjuna flea market', 'shopping', 'afternoon', 'Runs on Wednesdays in season.'],
    ['Chapora Fort for sunset', 'nature', 'evening', 'The path is loose stone, so go down before dark.']
  ] },
  Munnar: { state: 'Kerala', places: [
    ['Tea gardens and the KDHP Tea Museum', 'heritage', 'morning', 'Closed on Mondays.'],
    ['Eravikulam National Park', 'nature', 'morning', 'Book entry ahead. It closes for calving season, usually February to March.'],
    ['Mattupetty Dam and Echo Point', 'nature', 'afternoon', ''],
    ['Top Station viewpoint', 'nature', 'morning', 'Mist often covers the view by afternoon.'],
    ['Attukal waterfalls', 'nature', 'afternoon', 'Rocks are slippery, especially in the monsoon.'],
    ['Kerala sadya on a banana leaf', 'food', 'evening', '']
  ] },
  Alappuzha: { state: 'Kerala', places: [
    ['Backwater canoe through village canals', 'nature', 'morning', 'Wear the life jacket for the whole ride.'],
    ['Alappuzha beach and lighthouse', 'nature', 'evening', 'Currents are strong: wade, do not swim.'],
    ['Houseboat on Vembanad Lake', 'nature', 'afternoon', 'Check the boat has life jackets and a fire extinguisher.'],
    ['Marari beach', 'nature', 'afternoon', ''],
    ['Karimeen pollichathu lunch', 'food', 'afternoon', 'Pearl-spot fish cooked in banana leaf.'],
    ['Coir-making village visit', 'shopping', 'morning', '']
  ] },
  Kochi: { state: 'Kerala', places: [
    ['Fort Kochi and the Chinese fishing nets', 'heritage', 'morning', ''],
    ['Mattancherry Palace', 'heritage', 'morning', 'Closed on Fridays.'],
    ['Paradesi Synagogue and Jew Town', 'heritage', 'afternoon', 'Closed on Fridays and Saturdays.'],
    ['Kathakali performance', 'heritage', 'evening', 'Arrive early to watch the make-up.'],
    ['Seafood dinner in Fort Kochi', 'food', 'evening', ''],
    ['Cherai beach', 'nature', 'afternoon', '']
  ] },
  Manali: { state: 'Himachal Pradesh', places: [
    ['Hadimba Devi Temple', 'spiritual', 'morning', ''],
    ['Solang Valley', 'adventure', 'morning', 'Use only operators who show you their licence.'],
    ['Old Manali cafes', 'food', 'evening', ''],
    ['Vashisht hot springs', 'spiritual', 'afternoon', 'Separate baths for women and men.'],
    ['Jogini waterfall walk', 'nature', 'morning', 'Go with someone and start early.'],
    ['Naggar Castle', 'heritage', 'afternoon', ''],
    ['Atal Tunnel and Sissu', 'nature', 'morning', 'Check road status first in winter.']
  ] },
  Rishikesh: { state: 'Uttarakhand', places: [
    ['Ganga aarti at Triveni Ghat', 'spiritual', 'evening', 'Keep hold of children near the water.'],
    ['Beatles Ashram', 'heritage', 'morning', 'Inside a tiger reserve buffer: leave before closing time.'],
    ['Rafting on the Ganga', 'adventure', 'morning', 'Only with a licensed operator. Closed in the monsoon.'],
    ['Yoga class by the river', 'spiritual', 'morning', ''],
    ['Neer Garh waterfall', 'nature', 'afternoon', ''],
    ['Cafes near Ram Jhula', 'food', 'evening', 'The town is vegetarian and alcohol-free.']
  ] },
  Varanasi: { state: 'Uttar Pradesh', places: [
    ['Sunrise boat ride past the ghats', 'spiritual', 'morning', 'Fix the fare and the time before you board.'],
    ['Kashi Vishwanath Temple', 'spiritual', 'morning', 'Phones and bags are not allowed inside.'],
    ['Sarnath', 'heritage', 'afternoon', 'About 10 km from the city.'],
    ['Ganga aarti at Dashashwamedh Ghat', 'spiritual', 'evening', 'Very crowded: agree on a meeting point.'],
    ['Banarasi silk weavers', 'shopping', 'afternoon', 'Ask for the Silk Mark label.'],
    ['Kachori, lassi and malaiyo', 'food', 'morning', 'Malaiyo is a winter-only sweet.'],
    ['Ramnagar Fort', 'heritage', 'afternoon', '']
  ] },
  Leh: { state: 'Ladakh', places: [
    ['Rest day in Leh market', 'shopping', 'morning', 'Spend your first 24 to 48 hours resting to adjust to the altitude.'],
    ['Leh Palace', 'heritage', 'afternoon', 'Walk slowly and drink water.'],
    ['Shanti Stupa at sunset', 'spiritual', 'evening', ''],
    ['Thiksey Monastery', 'spiritual', 'morning', 'Morning prayers are open to visitors.'],
    ['Nubra Valley by Khardung La', 'nature', 'morning', 'Some areas need permits. Check before you leave.'],
    ['Pangong Lake', 'nature', 'morning', 'A long drive at high altitude. Turn back if anyone feels unwell.'],
    ['Thukpa and momos', 'food', 'evening', '']
  ] },
  Hampi: { state: 'Karnataka', places: [
    ['Virupaksha Temple', 'spiritual', 'morning', ''],
    ['Vittala Temple and the stone chariot', 'heritage', 'morning', 'Little shade: start early.'],
    ['Royal Enclosure and Lotus Mahal', 'heritage', 'afternoon', ''],
    ['Matanga Hill at sunset', 'nature', 'evening', 'Go in a group and carry a torch for the way down.'],
    ['Coracle ride on the Tungabhadra', 'adventure', 'afternoon', 'Not when the river is high.'],
    ['Sanapur Lake', 'nature', 'afternoon', '']
  ] },
  Mumbai: { state: 'Maharashtra', places: [
    ['Gateway of India and Colaba', 'heritage', 'morning', ''],
    ['Elephanta Caves', 'heritage', 'morning', 'Closed on Mondays.'],
    ['CSMVS museum and Kala Ghoda', 'heritage', 'afternoon', ''],
    ['Marine Drive at sunset', 'nature', 'evening', ''],
    ['Street food at Girgaon Chowpatty', 'food', 'evening', 'Choose busy stalls.'],
    ['Crawford Market', 'shopping', 'afternoon', 'Keep your phone in a front pocket.']
  ] },
  Darjeeling: { state: 'West Bengal', places: [
    ['Sunrise at Tiger Hill', 'nature', 'morning', 'Leave by 4 am and dress warmly.'],
    ['Darjeeling Himalayan Railway joy ride', 'heritage', 'morning', 'Book ahead on the railway site.'],
    ['Himalayan Mountaineering Institute and zoo', 'heritage', 'afternoon', 'Closed on Thursdays.'],
    ['Happy Valley tea estate', 'nature', 'afternoon', ''],
    ['Japanese Peace Pagoda', 'spiritual', 'afternoon', ''],
    ['Momos on Chowrasta', 'food', 'evening', '']
  ] },
  Amritsar: { state: 'Punjab', places: [
    ['Golden Temple', 'spiritual', 'morning', 'Cover your head and remove shoes.'],
    ['Jallianwala Bagh', 'heritage', 'morning', ''],
    ['Partition Museum', 'heritage', 'afternoon', 'Closed on Mondays.'],
    ['Attari-Wagah border ceremony', 'heritage', 'evening', 'Carry ID. Large bags are not allowed.'],
    ['Langar at the Golden Temple', 'food', 'afternoon', 'Free and open to everyone.'],
    ['Phulkari in Hall Bazaar', 'shopping', 'afternoon', ''],
    ['Amritsari kulcha', 'food', 'evening', '']
  ] }
}
