// Sample listings so that a new install has something to search and book.
// The hosts are invented. Each one is marked `sample: true` and labelled in the app.
const SAFE_STAY = ['Smoke alarm', 'Fire extinguisher', 'First-aid kit']

const stay = (title, city, state, category, price, capacity, bedrooms, hostName, scene, tone, amenities, description, extra = {}) => ({
  kind: 'stay', title, city, state, category, price, capacity, bedrooms, hostName, scene, tone, amenities, description,
  safety: SAFE_STAY, ...extra
})
const experience = (title, city, state, category, price, capacity, durationHours, hostName, scene, tone, languages, description, extra = {}) => ({
  kind: 'experience', title, city, state, category, price, capacity, durationHours, hostName, scene, tone, languages, description,
  safety: ['Small group', 'First-aid kit'], ...extra
})
const companion = (hostName, city, state, category, price, capacity, scene, tone, languages, title, description, extra = {}) => ({
  kind: 'companion', title, city, state, category, price, capacity, hostName, scene, tone, languages, description,
  safety: ['Shares live location during the day', 'Emergency contact on file'], ...extra
})

const W = { womenFriendly: true }
const S = { stepFree: true }

export const sampleListings = [
  stay('Kettuvallam houseboat with a private deck', 'Alappuzha', 'Kerala', 'Houseboat', 8200, 4, 2, 'Biju Thomas', 'backwaters', 'dawn',
    ['Meals included', 'Air conditioning', 'Private deck', 'Hot water'], 'A two-bedroom rice boat that drifts through the canals by day and moors beside paddy fields at night. Biju cooks, his brother steers, and breakfast arrives with the egrets.',
    { ...W, safety: [...SAFE_STAY, 'Life jackets for all guests', 'Crew on board all night'] }),
  stay('Blue-door haveli room in the old city', 'Jaipur', 'Rajasthan', 'Heritage', 3400, 2, 1, 'Meenakshi Rathore', 'haveli', 'dusk',
    ['Wi-Fi', 'Air conditioning', 'Breakfast', 'Rooftop'], 'A quiet courtyard room in a family haveli, ten minutes on foot from Hawa Mahal. The rooftop is yours in the evening, kites included.', W),
  stay('Cedar cottage above the Beas', 'Manali', 'Himachal Pradesh', 'Mountains', 4100, 4, 2, 'Tenzin Negi', 'mountains', 'day',
    ['Wi-Fi', 'Fireplace', 'Kitchen', 'Free parking', 'Hot water'], 'Two bedrooms, one wood stove and an apple orchard that runs down to the river. Snow usually arrives in late December.'),
  stay('Palm-shade beach hut in Palolem', 'Goa', 'Goa', 'Beach', 2600, 2, 1, 'Savio Fernandes', 'beach', 'dusk',
    ['Fan', 'Breakfast', 'Beach access', 'Hot water'], 'A simple wooden hut twenty steps from the sand. Mornings are quiet here, and the bay is one of the calmer ones for a swim.', W),
  stay('Planter’s bungalow in the tea hills', 'Munnar', 'Kerala', 'Farm', 5600, 6, 3, 'Anitha Varghese', 'tea', 'day',
    ['Wi-Fi', 'Breakfast', 'Kitchen', 'Free parking', 'Garden'], 'A 1930s bungalow with three bedrooms and a long veranda over the tea. Anitha will walk you through the picking rows before breakfast.', { ...W, ...S }),
  stay('Desert camp under the Sam dunes', 'Jaisalmer', 'Rajasthan', 'Camp', 4800, 3, 1, 'Khet Singh', 'dunes', 'night',
    ['Dinner and breakfast', 'Hot water', 'Bonfire', 'Free parking'], 'Canvas tents with proper beds and attached bathrooms. After dinner the lamps go off and the sky takes over.',
    { safety: [...SAFE_STAY, 'Staff on site all night'] }),
  stay('Lake Pichola window room', 'Udaipur', 'Rajasthan', 'Heritage', 6200, 2, 1, 'Digvijay Chauhan', 'lake', 'dawn',
    ['Wi-Fi', 'Air conditioning', 'Breakfast', 'Lake view'], 'One carved window seat, one very large lake. The house is on a pedestrian lane, so someone will meet you with your bags.', W),
  stay('Ghat-side guesthouse at Assi', 'Varanasi', 'Uttar Pradesh', 'Homestay', 1900, 3, 1, 'Sudha Mishra', 'ghats', 'dawn',
    ['Wi-Fi', 'Air conditioning', 'Home-cooked meals', 'Hot water'], 'Family-run rooms two lanes back from Assi Ghat. Sudha packs tea in a flask for the sunrise boat.', W),
  stay('Treehouse in a cardamom estate', 'Munnar', 'Kerala', 'Farm', 7300, 2, 1, 'Joseph Kurian', 'forest', 'day',
    ['Breakfast', 'Hot water', 'Private balcony', 'Guided walk'], 'Twelve metres up and completely private. The estate walks you in before dark and leaves a radio with you.',
    { safety: [...SAFE_STAY, 'Radio to the estate office'] }),
  stay('Ladakhi family home with a barley garden', 'Leh', 'Ladakh', 'Homestay', 2200, 4, 2, 'Stanzin Dolma', 'mountains', 'dusk',
    ['Home-cooked meals', 'Hot water', 'Garden', 'Free parking'], 'Rooms on the upper floor of a whitewashed family home, ten minutes from the market. Dolma insists on a rest day, and she is right.',
    { ...W, safety: [...SAFE_STAY, 'Oxygen cylinder in the house'] }),
  stay('Bandra studio near the sea face', 'Mumbai', 'Maharashtra', 'City', 4500, 2, 1, 'Rhea D’Souza', 'city', 'night',
    ['Wi-Fi', 'Air conditioning', 'Kitchen', 'Lift', 'Washing machine'], 'A compact studio on a lively lane, five minutes from Carter Road. Step-free from the street to the shower.', { ...W, ...S }),
  stay('Boulder-view farm stay', 'Hampi', 'Karnataka', 'Farm', 2400, 4, 2, 'Manjunath Gowda', 'ruins', 'dusk',
    ['Breakfast', 'Fan', 'Bicycles', 'Garden'], 'Banana fields on one side, boulders on the other. Bicycles are free, and the ruins are a flat half-hour ride.', S),

  experience('Cook a Rajasthani thali at home', 'Jaipur', 'Rajasthan', 'Food', 1400, 6, 3, 'Kamla Devi', 'food', 'day', ['Hindi', 'English'],
    'Shop for vegetables in the lane market, then roll, fry and temper your way to a full thali in Kamla’s kitchen. You eat what you make.', W),
  experience('Hand block-printing in Bagru', 'Jaipur', 'Rajasthan', 'Craft', 1800, 8, 4, 'Irfan Chhipa', 'craft', 'day', ['Hindi', 'English'],
    'Mix natural dyes, choose from teak blocks older than your grandparents, and print a scarf to take home.'),
  experience('Sunrise boat and old-city walk', 'Varanasi', 'Uttar Pradesh', 'Heritage walk', 900, 8, 3, 'Ashok Nishad', 'ghats', 'dawn', ['Hindi', 'English'],
    'Row past the ghats as the city wakes, then walk the lanes for kachori and chai. Ends at your door.', W),
  experience('Village canoe through narrow canals', 'Alappuzha', 'Kerala', 'Nature', 1100, 6, 3, 'Latha Mohan', 'backwaters', 'day', ['Malayalam', 'English'],
    'Small canoes reach the canals that houseboats cannot. Stops for coir-making and a toddy-shop lunch, with or without the toddy.', { safety: ['Life jackets for all guests', 'Small group', 'First-aid kit'] }),
  experience('Riverside yoga for beginners', 'Rishikesh', 'Uttarakhand', 'Wellness', 600, 12, 2, 'Nandini Rawat', 'river', 'dawn', ['Hindi', 'English'],
    'A gentle morning class on a covered deck above the Ganga. Mats provided, and nobody will ask you to touch your toes.', { ...W, ...S }),
  experience('Lantern walk through Fort Kochi', 'Kochi', 'Kerala', 'Heritage walk', 750, 10, 2, 'Daniel Mathew', 'street', 'night', ['English', 'Malayalam'],
    'Four centuries of traders, told in two hours on mostly flat streets. Finishes with ginger coffee by the fishing nets.', { ...W, ...S }),
  experience('Guided day hike to Hampta meadows', 'Manali', 'Himachal Pradesh', 'Adventure', 2200, 8, 8, 'Vikram Thakur', 'mountains', 'dawn', ['Hindi', 'English'],
    'A steady climb through birch forest to open meadow. Packed lunch, two guides, and a turn-back time that does not move.', { safety: ['Two guides per group', 'First-aid kit', 'Fixed turn-back time'] }),
  experience('Tea-tasting and garden walk', 'Darjeeling', 'West Bengal', 'Food', 950, 8, 2, 'Pema Lama', 'tea', 'dawn', ['Nepali', 'English', 'Hindi'],
    'Walk the rows with a picker, then taste first flush beside second flush and learn why people argue about it.'),

  companion('Farida Khan', 'Jaipur', 'Rajasthan', 'Women-led', 2800, 4, 'haveli', 'dawn', ['Hindi', 'English', 'Urdu'], 'Old-city days for women travelling alone',
    'Markets, courtyards and the good tailor. Farida plans the day around when lanes are busy and calm, and sees you to your door at the end of it.', W),
  companion('Thomas Kurian', 'Kochi', 'Kerala', 'Senior care', 3200, 2, 'street', 'day', ['Malayalam', 'English', 'Hindi'], 'Slow, step-free days for older travellers',
    'A retired nurse who knows every bench, ramp and clean washroom in Fort Kochi. Happy to push a wheelchair.', { ...W, ...S, safety: ['Trained in first aid', 'Shares live location during the day', 'Emergency contact on file'] }),
  companion('Lobsang Tashi', 'Leh', 'Ladakh', 'Trek guide', 3500, 6, 'mountains', 'day', ['Ladakhi', 'Hindi', 'English'], 'Monasteries and day treks at altitude',
    'Sets the pace by your breathing and not by the clock. Carries an oximeter and checks everyone twice a day.', { safety: ['Carries oximeter and oxygen', 'Trained in first aid', 'Shares live location during the day'] }),
  companion('Priyanka Das', 'Varanasi', 'Uttar Pradesh', 'Women-led', 2500, 3, 'ghats', 'dusk', ['Hindi', 'Bengali', 'English'], 'Ghats, weavers and evening aarti',
    'Knows where to stand at the aarti so that you can see it and still breathe.', W),
  companion('Joaquim Pereira', 'Goa', 'Goa', 'Family help', 2900, 6, 'beach', 'day', ['Konkani', 'English', 'Hindi'], 'Goa with children, minus the stress',
    'Calm beaches, early dinners and a car with two child seats. Joaquim has three of his own.', W),
  companion('Arjun Deshmukh', 'Mumbai', 'Maharashtra', 'City guide', 2600, 5, 'city', 'dusk', ['Marathi', 'Hindi', 'English'], 'Mumbai by local train and on foot',
    'From the flower market at dawn to Marine Drive at dusk. He will teach you how to board a local without losing a shoe.')
].map(listing => ({ ...listing, sample: true, verificationStatus: 'verified' }))
