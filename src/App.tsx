import { photos } from './photos';
import { FaWhatsapp } from 'react-icons/fa6';
import { useMemo, useState, type FormEvent } from 'react';
import { Dumbbell, Phone, MessageCircle, Clock, MapPin, Star, ArrowRight, ArrowUpRight, Check, ChevronDown, Flame, HeartPulse, Zap, Users, Trophy, CalendarDays, Menu, X, Sparkles, Target, ShieldCheck } from 'lucide-react';

import { useContent, sendEnquiry, hasServer, type SendResult } from './content';
import { SocialLinks } from './SocialLinks';
import { DAYS } from '../shared/schema.mjs';
import { Dumbbell as Dumbbell3D } from './Dumbbell';
import { Cube } from './Cube';
import { useActiveSection, useGlow, useReveal, useTilt } from './effects';
import logoImg from './assets/aqube-logo.webp';

const { heroImg, freeWeightsImg, cardioImg, ptImg, yogaImg, battleRopesImg } = photos;
const { freeWeightsImg: tourDefaultImg, freeWeightsImg: tourFreeWeightsImg, cardioImg: tourCardioImg, battleRopesImg: tourStrengthImg, yogaImg: tourYogaImg, ptImg: tourPtImg } = photos;

const MENU = ['Home', 'Programs', 'Trainers', 'Membership', 'Schedule', 'Reels', 'Branches', 'Franchise', 'Contact'];
const MENU_IDS = MENU.map((l) => l.toLowerCase());

const FACILITIES = [
  { icon: <Dumbbell size={20} />, title: 'Jerai Fitness + Reebok', text: 'Commercial strength and cardio equipment, dumbbell racks and strength stations.' },
  { icon: <Flame size={20} />, title: 'Steam', text: 'Relax and loosen up after a hard session.' },
  { icon: <Zap size={20} />, title: 'Ice bath', text: 'A dedicated cold recovery zone.' },
  { icon: <HeartPulse size={20} />, title: 'Zumba + Yoga studio', text: 'Group batches in a separate studio space.' },
];

type Program = { id: string; title: string; desc: string; duration: string; intensity: string; detail: string; icon: string; gradient: string; image: string; imageAlt: string };

const PROGRAMS: Program[] = [
  { id: 'strength', title: 'Strength Training', desc: 'Progressive overload, barbell work and smart programming to build real, lasting strength.', duration: '60 min', intensity: 'High', detail: 'Weeks 1–4: movement foundations + progressive overload. Weeks 5–8: heavy compound lifts, accessory work and recovery checks with your coach.', icon: 'ST', gradient: 'from-[#2e2300] to-[#121212]', image: freeWeightsImg, imageAlt: 'Free weights area with dumbbells' },
  { id: 'fatloss', title: 'Cardio & Fat Loss', desc: 'A calorie-smart training + nutrition plan that protects muscle while you lose fat sustainably.', duration: '45 min', intensity: 'Medium–High', detail: 'Metabolic circuits, step targets and weekly check-ins. Nutrition guidance focused on protein, portions and habits you can keep.', icon: 'FL', gradient: 'from-[#202020] to-[#0f0f0f]', image: cardioImg, imageAlt: 'Cardio machines in the gym' },
  { id: 'muscle', title: 'Muscle Gain', desc: 'Hypertrophy training, tracking and fueling built to add lean muscle without guesswork.', duration: '60 min', intensity: 'High', detail: 'Push / pull / legs split, rep and load tracking, and a surplus plan adjusted every two weeks based on your progress.', icon: 'MG', gradient: 'from-[#2e2300] to-[#151515]', image: heroImg, imageAlt: 'Gym floor with strength equipment' },
  { id: 'pt', title: 'Personal Training', desc: 'One-on-one coaching, fully personalised programming and accountability at every session.', duration: '60 min', intensity: 'Custom', detail: 'Movement screening, custom plan, nutrition coaching and direct coach support. Ideal if you want faster results with full guidance.', icon: 'PT', gradient: 'from-[#252525] to-[#101010]', image: ptImg, imageAlt: 'Personal training session in progress' },
  { id: 'zumba', title: 'Zumba', desc: 'High-energy dance batches that build stamina and make cardio something to look forward to.', duration: '45 min', intensity: 'Medium–High', detail: 'Warm-up, easy-to-follow routines and a cool-down. No dance experience needed. Ask us for the current batch timings.', icon: 'ZU', gradient: 'from-[#2e2300] to-[#101010]', image: yogaImg, imageAlt: 'Group studio' },
  { id: 'yoga', title: 'Yoga & Recovery', desc: 'Yoga and mobility batches, plus a steam and ice bath zone to help you recover.', duration: '50 min', intensity: 'Low–Medium', detail: 'Guided mobility, yoga flows, breathwork and foam-rolling routines to improve flexibility and speed up recovery.', icon: 'YR', gradient: 'from-[#222222] to-[#0f0f0f]', image: yogaImg, imageAlt: 'Calm yoga studio' },
];


type WeekDay = { day: string; title: string; focus: string; exercises: { name: string; sets: string }[] };

function buildWeekPlan(goal: string, experience: string, days: number): WeekDay[] {
  const beginner = experience === 'Beginner';
  const heavy = goal === 'Muscle Gain';
  const fatLoss = goal === 'Fat Loss';
  const pick = (b: string, i: string) => (beginner ? b : i);
  const all: WeekDay[] = [
    {
      day: 'Day 1', title: 'Chest + Triceps',
      focus: fatLoss ? 'Higher reps + cardio finisher' : heavy ? 'Heavy pressing' : 'Balanced upper-body push',
      exercises: fatLoss ? [
        { name: 'Bench Press', sets: pick('3x10', '4x12') }, { name: 'Push-ups', sets: pick('3x12', '4x15') },
        { name: 'Cable Fly', sets: '3x15' }, { name: 'Triceps Pushdown', sets: '3x15' },
      ] : heavy ? [
        { name: 'Bench Press', sets: pick('3x8', '4x8') }, { name: 'Incline Dumbbell Press', sets: pick('3x10', '4x10') },
        { name: 'Weighted Dips', sets: '3x10' }, { name: 'Overhead Triceps Extension', sets: '3x12' },
      ] : [
        { name: 'Dumbbell Bench Press', sets: '3x12' }, { name: 'Push-ups', sets: '3x12' },
        { name: 'Chest Fly', sets: '3x12' }, { name: 'Triceps Dip', sets: '3x10' },
      ],
    },
    {
      day: 'Day 2', title: 'Back + Biceps',
      focus: fatLoss ? 'Pulling strength + conditioning' : heavy ? 'Heavy pulls' : 'Posture + pulling strength',
      exercises: fatLoss ? [
        { name: 'Lat Pulldown', sets: '3x12' }, { name: 'Seated Row', sets: '3x12' },
        { name: 'Dumbbell Curl', sets: '3x15' }, { name: 'Hammer Curl', sets: '3x15' },
      ] : heavy ? [
        { name: 'Deadlift', sets: pick('3x6', '4x6') }, { name: 'Barbell Row', sets: pick('3x8', '4x8') },
        { name: 'Pull-ups', sets: '3x8' }, { name: 'Barbell Curl', sets: '3x10' },
      ] : [
        { name: 'Lat Pulldown', sets: '3x12' }, { name: 'One-Arm Dumbbell Row', sets: '3x12' },
        { name: 'Face Pull', sets: '3x15' }, { name: 'Dumbbell Curl', sets: '3x12' },
      ],
    },
    {
      day: 'Day 3', title: 'Legs',
      focus: fatLoss ? 'High-rep legs + steps' : heavy ? 'Heavy lower body' : 'Lower-body foundation',
      exercises: fatLoss ? [
        { name: 'Goblet Squat', sets: '3x15' }, { name: 'Leg Press', sets: '3x15' },
        { name: 'Walking Lunges', sets: '3x12 each' }, { name: 'Calf Raises', sets: '3x20' },
      ] : heavy ? [
        { name: 'Back Squat', sets: pick('3x8', '4x8') }, { name: 'Romanian Deadlift', sets: '3x10' },
        { name: 'Leg Press', sets: '3x12' }, { name: 'Standing Calf Raise', sets: '4x12' },
      ] : [
        { name: 'Goblet Squat', sets: '3x12' }, { name: 'Leg Press', sets: '3x12' },
        { name: 'Lunges', sets: '3x10 each' }, { name: 'Calf Raises', sets: '3x15' },
      ],
    },
    {
      day: 'Day 4', title: 'Shoulders + Core',
      focus: fatLoss ? 'Shoulders, core + HIIT' : heavy ? 'Overhead strength' : 'Shoulders + stable core',
      exercises: fatLoss ? [
        { name: 'Shoulder Press', sets: '3x12' }, { name: 'Lateral Raises', sets: '3x15' },
        { name: 'Plank', sets: '3x45 sec' }, { name: 'HIIT Finisher — Bike', sets: '10 min' },
      ] : heavy ? [
        { name: 'Overhead Press', sets: pick('3x8', '4x8') }, { name: 'Lateral Raise', sets: '4x12' },
        { name: 'Rear Delt Fly', sets: '3x15' }, { name: 'Hanging Leg Raise', sets: '3x12' },
      ] : [
        { name: 'Dumbbell Shoulder Press', sets: '3x12' }, { name: 'Lateral Raise', sets: '3x12' },
        { name: 'Dead Bug', sets: '3x10 each' }, { name: 'Plank', sets: '3x40 sec' },
      ],
    },
    {
      day: 'Day 5', title: 'Full Body / HIIT',
      focus: fatLoss ? 'Full-body conditioning' : heavy ? 'Full-body strength + finisher' : 'Full-body movement',
      exercises: fatLoss ? [
        { name: 'Kettlebell Swing', sets: '3x15' }, { name: 'Battle Ropes', sets: '3x30 sec' },
        { name: 'Burpees', sets: '3x12' }, { name: 'Mountain Climbers', sets: '3x30 sec' },
      ] : heavy ? [
        { name: 'Back Squat', sets: '3x8' }, { name: 'Bench Press', sets: '3x8' },
        { name: 'Barbell Row', sets: '3x10' }, { name: 'Sled Push / HIIT', sets: '10 min' },
      ] : [
        { name: 'Squat to Press', sets: '3x10' }, { name: 'Push-ups', sets: '3x10' },
        { name: 'Dumbbell Row', sets: '3x12' }, { name: 'Bike Intervals', sets: '10 min' },
      ],
    },
  ];
  return all.slice(0, days);
}

type TourZone = { id: string; label: string; image: string; alt: string; title: string; desc: string; equipment: string[]; classes: string[] };
const TOUR_ZONES: TourZone[] = [
  { id: 'free-weights', label: 'Free Weights Zone', image: tourFreeWeightsImg, alt: 'Free Weights Zone with dumbbells', title: 'Free Weights Zone', desc: 'Dumbbells, plates and benches in an open, well-lit area — with a coach on the floor to check your form.', equipment: ["Dumbbell racks","Barbells","Benches"], classes: ['Strength Foundations', 'Muscle Lab — Push', 'Muscle Lab — Pull'] },
  { id: 'cardio', label: 'Cardio Zone', image: tourCardioImg, alt: 'Cardio Zone with machines', title: 'Cardio Zone', desc: 'Treadmills and cardio machines for warm-ups, fat-loss intervals and steady-state cardio.', equipment: ["Treadmills","Reebok cardio equipment"], classes: ['Zumba', 'Fat Loss Circuit', 'Full-Body Conditioning'] },
  { id: 'strength', label: 'Strength Area', image: tourStrengthImg, alt: 'Strength Area with racks and platforms', title: 'Strength Area', desc: 'Racks, platforms and barbells built for squats, deadlifts and progressive overload — safely.', equipment: ["Jerai Fitness machines","Racks","Strength stations"], classes: ['Strength — Legs', 'Strength — Full Body', 'Strength — Pull Day'] },
  { id: 'yoga', label: 'Zumba + Yoga Studio', image: tourYogaImg, alt: 'Group studio', title: 'Zumba + Yoga Studio', desc: 'A separate studio space for Zumba and Yoga batches.', equipment: ["Zumba batches","Yoga batches"], classes: ['Yoga Flow', 'Yoga & Mobility', 'Sunday Mobility', 'Sunset Yoga'] },
  { id: 'pt', label: 'Personal Training Zone', image: tourPtImg, alt: 'Personal Training Zone', title: 'Personal Training Zone', desc: 'A dedicated 1-on-1 coaching space where your trainer builds the session around your goal.', equipment: ["Certified trainers","3 free trial sessions"], classes: ['Personal Training', 'Movement Assessment', 'Mobility & Recovery'] },
  { id: 'recovery', label: 'Steam + Ice Bath', image: tourDefaultImg, alt: 'Preview image of the gym', title: 'Steam + Ice Bath', desc: 'A recovery zone for after training, with steam and an ice bath.', equipment: ['Steam', 'Ice bath'], classes: ['Use it after your workout'] },
];

type DietPlan = { meals: { label: string; items: string; detail: string }[]; protein: string; calories: string; grocery: string[]; weeklyCost: string };
const DIET_PLANS: Record<string, DietPlan> = {
  'Veg|Fat Loss|150': { protein: '65 g', calories: '1,650 kcal', weeklyCost: '₹1,050', meals: [
    { label: 'Breakfast', items: 'Poha + Sprouts', detail: 'Light, filling and high in fibre to start the day.' },
    { label: 'Lunch', items: 'Dal + Rice + Salad', detail: 'Protein from dal, plus fresh salad for volume.' },
    { label: 'Pre-Workout', items: 'Banana + Peanuts', detail: 'Quick energy about 60–90 minutes before training.' },
    { label: 'Dinner', items: 'Paneer + Roti + Salad', detail: 'Paneer keeps protein up without a heavy dinner.' },
  ], grocery: ['Paneer 500 g', 'Sprouts 500 g', 'Dal 1 kg', 'Rice 1 kg', 'Poha 500 g', 'Peanuts 250 g', 'Seasonal vegetables 2 kg', 'Bananas 6'] },
  'Veg|Fat Loss|250': { protein: '80 g', calories: '1,750 kcal', weeklyCost: '₹1,750', meals: [
    { label: 'Breakfast', items: 'Sprouts + Poha + Curd', detail: 'Adds curd for extra protein and fullness.' },
    { label: 'Lunch', items: 'Paneer + Dal + Rice + Salad', detail: 'A bigger protein portion at lunch.' },
    { label: 'Pre-Workout', items: 'Banana + Roasted Chana', detail: 'Steady energy without feeling heavy.' },
    { label: 'Dinner', items: 'Paneer + 1 Roti + Salad', detail: 'Lighter dinner, still protein-focused.' },
  ], grocery: ['Paneer 1 kg', 'Curd 1 kg', 'Sprouts 1 kg', 'Dal 1 kg', 'Rice 1 kg', 'Poha 500 g', 'Roasted chana 500 g', 'Seasonal vegetables 3 kg', 'Bananas 12'] },
  'Veg|Fat Loss|400': { protein: '95 g', calories: '1,850 kcal', weeklyCost: '₹2,800', meals: [
    { label: 'Breakfast', items: 'Paneer Bhurji + Sprouts', detail: 'High-protein breakfast to stay full longer.' },
    { label: 'Lunch', items: 'Paneer + Dal + Brown Rice + Salad', detail: 'Balanced plate with more protein variety.' },
    { label: 'Pre-Workout', items: 'Banana + Peanuts + Curd', detail: 'Energy plus protein before training.' },
    { label: 'Dinner', items: 'Tofu / Paneer + Salad + Soup', detail: 'Light, protein-rich dinner.' },
  ], grocery: ['Paneer 1.5 kg', 'Tofu 500 g', 'Curd 1.5 kg', 'Dal 1 kg', 'Brown rice 1 kg', 'Sprouts 1 kg', 'Peanuts 500 g', 'Seasonal vegetables 4 kg', 'Bananas 12'] },
  'Veg|Muscle Gain|150': { protein: '85 g', calories: '2,200 kcal', weeklyCost: '₹1,050', meals: [
    { label: 'Breakfast', items: 'Paneer + Oats + Banana', detail: 'Protein, slow carbs and fruit for a bigger start.' },
    { label: 'Lunch', items: 'Dal + Rice + Paneer + Salad', detail: 'A fuller lunch to support muscle gain.' },
    { label: 'Pre-Workout', items: 'Banana + Peanuts + Milk', detail: 'Extra calories before training.' },
    { label: 'Dinner', items: 'Soy Chunks + Roti + Salad', detail: 'Budget-friendly protein at dinner.' },
  ], grocery: ['Paneer 1 kg', 'Soy chunks 500 g', 'Oats 500 g', 'Dal 1 kg', 'Rice 1.5 kg', 'Peanuts 500 g', 'Milk 3 litres', 'Seasonal vegetables 3 kg', 'Bananas 12'] },
  'Veg|Muscle Gain|250': { protein: '110 g', calories: '2,400 kcal', weeklyCost: '₹1,750', meals: [
    { label: 'Breakfast', items: 'Paneer + Oats + Milk + Banana', detail: 'A calorie-dense, protein-rich breakfast.' },
    { label: 'Lunch', items: 'Dal + Paneer + Rice + Salad', detail: 'Double protein source at lunch.' },
    { label: 'Pre-Workout', items: 'Banana + Peanut Butter + Milk', detail: 'Easy calories before a heavy session.' },
    { label: 'Dinner', items: 'Paneer + Soy + Roti + Salad', detail: 'Two protein sources to hit the target.' },
  ], grocery: ['Paneer 1.5 kg', 'Soy chunks 750 g', 'Oats 1 kg', 'Peanut butter 500 g', 'Dal 1 kg', 'Rice 2 kg', 'Milk 5 litres', 'Seasonal vegetables 3 kg', 'Bananas 18'] },
  'Veg|Muscle Gain|400': { protein: '130 g', calories: '2,600 kcal', weeklyCost: '₹2,800', meals: [
    { label: 'Breakfast', items: 'Paneer Bhurji + Oats + Nuts', detail: 'Protein, carbs and healthy fats.' },
    { label: 'Lunch', items: 'Paneer + Dal + Rice + Curd + Salad', detail: 'A full muscle-gain plate.' },
    { label: 'Pre-Workout', items: 'Banana + Whey Alternative + Peanuts', detail: 'Coach-guided protein before training.' },
    { label: 'Dinner', items: 'Tofu + Paneer + Roti + Salad', detail: 'High-protein dinner with variety.' },
  ], grocery: ['Paneer 2 kg', 'Tofu 1 kg', 'Curd 2 kg', 'Oats 1 kg', 'Dal 1 kg', 'Rice 2 kg', 'Mixed nuts 500 g', 'Peanuts 500 g', 'Seasonal vegetables 4 kg', 'Bananas 18'] },
  'Non-Veg|Fat Loss|150': { protein: '90 g', calories: '1,700 kcal', weeklyCost: '₹1,050', meals: [
    { label: 'Breakfast', items: 'Eggs + Poha', detail: 'Protein-rich eggs with a light carb base.' },
    { label: 'Lunch', items: 'Chicken + Rice + Salad', detail: 'Lean protein with a controlled rice portion.' },
    { label: 'Pre-Workout', items: 'Banana + Peanuts', detail: 'Quick energy before training.' },
    { label: 'Dinner', items: 'Egg + Roti + Salad', detail: 'Light dinner, still protein-focused.' },
  ], grocery: ['Eggs 12', 'Chicken 1 kg', 'Poha 500 g', 'Rice 1 kg', 'Peanuts 250 g', 'Seasonal vegetables 2 kg', 'Bananas 6'] },
  'Non-Veg|Fat Loss|250': { protein: '110 g', calories: '1,850 kcal', weeklyCost: '₹1,750', meals: [
    { label: 'Breakfast', items: 'Eggs + Oats + Banana', detail: 'Slow carbs plus protein for steady energy.' },
    { label: 'Lunch', items: 'Chicken + Dal + Rice + Salad', detail: 'Two protein sources at lunch.' },
    { label: 'Pre-Workout', items: 'Banana + Roasted Chana', detail: 'Light fuel before training.' },
    { label: 'Dinner', items: 'Chicken + Salad + Soup', detail: 'Lighter, protein-rich dinner.' },
  ], grocery: ['Eggs 18', 'Chicken 2 kg', 'Oats 500 g', 'Dal 1 kg', 'Rice 1 kg', 'Roasted chana 500 g', 'Seasonal vegetables 3 kg', 'Bananas 12'] },
  'Non-Veg|Fat Loss|400': { protein: '130 g', calories: '1,950 kcal', weeklyCost: '₹2,800', meals: [
    { label: 'Breakfast', items: 'Eggs + Paneer + Sprouts', detail: 'High-protein breakfast with fibre.' },
    { label: 'Lunch', items: 'Chicken + Brown Rice + Salad', detail: 'Lean, filling and easy to track.' },
    { label: 'Pre-Workout', items: 'Banana + Curd', detail: 'Light and easy to digest.' },
    { label: 'Dinner', items: 'Fish / Chicken + Salad + Soup', detail: 'Protein-rich dinner without heavy carbs.' },
  ], grocery: ['Eggs 24', 'Chicken 2.5 kg', 'Fish 500 g', 'Paneer 500 g', 'Curd 1 kg', 'Brown rice 1 kg', 'Sprouts 500 g', 'Seasonal vegetables 4 kg', 'Bananas 12'] },
  'Non-Veg|Muscle Gain|150': { protein: '110 g', calories: '2,300 kcal', weeklyCost: '₹1,050', meals: [
    { label: 'Breakfast', items: 'Eggs + Oats + Banana', detail: 'Protein plus slow carbs for a bigger day.' },
    { label: 'Lunch', items: 'Chicken + Rice + Salad', detail: 'A fuller lunch to support training.' },
    { label: 'Pre-Workout', items: 'Banana + Peanuts + Milk', detail: 'Extra calories before training.' },
    { label: 'Dinner', items: 'Eggs + Roti + Salad', detail: 'Budget-friendly protein at dinner.' },
  ], grocery: ['Eggs 18', 'Chicken 1.5 kg', 'Oats 500 g', 'Rice 1.5 kg', 'Peanuts 500 g', 'Milk 3 litres', 'Seasonal vegetables 3 kg', 'Bananas 12'] },
  'Non-Veg|Muscle Gain|250': { protein: '135 g', calories: '2,500 kcal', weeklyCost: '₹1,750', meals: [
    { label: 'Breakfast', items: 'Eggs + Oats + Milk + Banana', detail: 'Calorie-dense and protein-rich.' },
    { label: 'Lunch', items: 'Chicken + Dal + Rice + Salad', detail: 'Two protein sources at lunch.' },
    { label: 'Pre-Workout', items: 'Banana + Peanut Butter + Milk', detail: 'Easy calories before a heavy session.' },
    { label: 'Dinner', items: 'Chicken + Roti + Salad', detail: 'Protein-rich dinner with variety.' },
  ], grocery: ['Eggs 24', 'Chicken 2.5 kg', 'Oats 1 kg', 'Peanut butter 500 g', 'Dal 1 kg', 'Rice 2 kg', 'Milk 5 litres', 'Seasonal vegetables 3 kg', 'Bananas 18'] },
  'Non-Veg|Muscle Gain|400': { protein: '160 g', calories: '2,800 kcal', weeklyCost: '₹2,800', meals: [
    { label: 'Breakfast', items: 'Eggs + Oats', detail: 'A classic high-protein, high-energy start.' },
    { label: 'Lunch', items: 'Chicken + Rice', detail: 'A full muscle-gain plate with salad.' },
    { label: 'Pre-Workout', items: 'Whey + Banana', detail: 'Fast protein and quick energy before training.' },
    { label: 'Dinner', items: 'Chicken + Roti + Salad', detail: 'Lean protein to close the day.' },
  ], grocery: ['Eggs 24', 'Chicken 3 kg', 'Oats 1 kg', 'Whey 1 kg', 'Rice 2 kg', 'Peanut butter 500 g', 'Milk 5 litres', 'Seasonal vegetables 4 kg', 'Bananas 18'] },
};

const initials = (name: string) => name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();

export default function App() {
  const { settings, trainers: TRAINERS, branches: FRANCHISES, plans: PLANS, classes: CLASSES, reels: REELS, faqs: FAQS } = useContent();
  const PHONE = settings.phone;
  const PHONE_LABEL = /^91\d{10}$/.test(PHONE) ? `+91 ${PHONE.slice(2, 7)} ${PHONE.slice(7)}` : `+${PHONE}`;
  const ADDRESS = settings.address;
  const TIMINGS = settings.timings || 'Message us for current timings';
  const mapLink = (address: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('AQube Fitness, ' + address)}`;
  const MAP = settings.maps || mapLink(ADDRESS);
  const wa = (text: string) => `https://wa.me/${PHONE}?text=${encodeURIComponent(text)}`;
  const social = <SocialLinks settings={settings} map={MAP} whatsapp={wa('Hi AQube Fitness, I would like to know more about the gym.')} />;
  const [sending, setSending] = useState(false);
  const [botField, setBotField] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const active = useActiveSection(MENU_IDS);
  useTilt();
  useGlow();
  useReveal();
  const [trialName, setTrialName] = useState('');
  const [trialMobile, setTrialMobile] = useState('');
  const [trialGoal, setTrialGoal] = useState('Fat Loss');
  const [trialSlot, setTrialSlot] = useState('6:00 – 8:00 AM');
  const [asking, setAsking] = useState(false); // the form sends a question instead of a trial booking
  const [question, setQuestion] = useState('');
  const [trialError, setTrialError] = useState('');
  const [trialBooked, setTrialBooked] = useState<null | { name: string; mobile: string; goal: string; slot: string; trainer: string; plan: string; question: string; result: SendResult }>(null);

  const [selectedProgram, setSelectedProgram] = useState<string | null>(null);
  const [selectedTrainer, setSelectedTrainer] = useState('');
  const [selectedPlan, setSelectedPlan] = useState('');

  const [height, setHeight] = useState('170');
  const [weight, setWeight] = useState('72');
  const [bmiGoal, setBmiGoal] = useState('Fat Loss');
  const [bmiResult, setBmiResult] = useState<null | { bmi: number; category: string; plan: string; color: string }>(null);

  const [day, setDay] = useState('Mon');

  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [showDirections, setShowDirections] = useState(false);
  const [fran, setFran] = useState({ name: '', mobile: '', area: '' });
  const [franError, setFranError] = useState('');
  const [franDone, setFranDone] = useState(false);

  const [plannerGoal, setPlannerGoal] = useState('Fat Loss');
  const [plannerExperience, setPlannerExperience] = useState('Beginner');
  const [plannerDays, setPlannerDays] = useState(3);
  const [plannerPlan, setPlannerPlan] = useState<WeekDay[] | null>(null);

  const [activeZoneId, setActiveZoneId] = useState<string | null>(null);
  const activeZone = TOUR_ZONES.find((z) => z.id === activeZoneId) ?? null;
  const displayZone = activeZone ?? { id: 'overview', label: 'AQube Fitness', image: tourDefaultImg, alt: 'Gym floor', title: 'Welcome to AQube', desc: 'Start with a look around the main floor, then pick a zone below to explore it in detail.', equipment: ['4,000 sq. ft. floor', 'Jerai Fitness + Reebok equipment', 'Steam and ice bath zone', 'Zumba + Yoga studio'], classes: ['Free trial tour', 'Movement assessment', 'Coach-led first session'] };

  const [dietType, setDietType] = useState('Veg');
  const [dietBudget, setDietBudget] = useState(150);
  const [dietGoal, setDietGoal] = useState('Fat Loss');
  const [dietPlan, setDietPlan] = useState<DietPlan | null>(null);

  const scrollToId = (id: string) => {
    if (id === 'trial') setAsking(false);
    document.getElementById(id)?.scrollIntoView();
    setMenuOpen(false);
  };

  const askFranchise = (area: string) => {
    setFran((f) => ({ ...f, area: area || f.area }));
    setFranDone(false);
    scrollToId('franchise');
  };

  // Free WhatsApp: opens a chat with the gym, message already written. The visitor presses send.
  const trialLink = (t: { name: string; mobile: string; goal: string; slot: string; trainer: string; plan: string; question: string }) =>
    wa(`Hi AQube Fitness, ${t.question ? 'I have a question' : 'I would like a free trial'}.\nName: ${t.name}\nMobile: ${t.mobile}${t.question ? `\nQuestion: ${t.question}` : `\nGoal: ${t.goal}\nPreferred time: ${t.slot}`}${t.trainer ? `\nTrainer: ${t.trainer}` : ''}${t.plan ? `\nPlan: ${t.plan}` : ''}`);

  const submitTrial = async () => {
    setTrialError('');
    if (!trialName.trim() || !trialMobile.trim()) { setTrialError('Please add your name and mobile number.'); return; }
    if (trialMobile.replace(/\D/g, '').length < 10) { setTrialError('Please enter a valid 10-digit mobile number.'); return; }
    if (asking && !question.trim()) { setTrialError('Please write your question.'); return; }
    const details = { name: trialName.trim(), mobile: trialMobile.trim(), goal: asking ? '' : trialGoal, slot: asking ? '' : trialSlot, trainer: selectedTrainer, plan: selectedPlan, question: asking ? question.trim() : '' };
    window.open(trialLink(details), '_blank', 'noopener'); // before any waiting, or the browser blocks it
    setSending(true);
    try { setTrialBooked({ ...details, result: await sendEnquiry({ kind: asking ? 'question' : 'trial', website: botField, ...details }) }); }
    catch (e) { setTrialError((e as Error).message); }
    finally { setSending(false); }
  };

  const franchiseLink = () => wa(`Hi AQube Fitness, I am interested in opening an AQube franchise.\nName: ${fran.name.trim()}\nMobile: ${fran.mobile.trim()}\nArea: ${fran.area.trim()}`);
  const submitFranchise = async (e: FormEvent) => {
    e.preventDefault();
    setFranError('');
    if (!fran.name.trim() || !fran.area.trim()) { setFranError('Please add your name and area.'); return; }
    if (fran.mobile.replace(/\D/g, '').length < 10) { setFranError('Please enter a valid 10-digit mobile number.'); return; }
    window.open(franchiseLink(), '_blank', 'noopener');
    setSending(true);
    try { await sendEnquiry({ kind: 'franchise', name: fran.name.trim(), mobile: fran.mobile.trim(), area: fran.area.trim() }); setFranDone(true); }
    catch (x) { setFranError((x as Error).message); }
    finally { setSending(false); }
  };

  const calculateBmi = () => {
    const h = Number(height); const w = Number(weight);
    if (!h || !w || h < 100 || h > 230 || w < 25 || w > 250) { setBmiResult(null); return; }
    const bmi = w / Math.pow(h / 100, 2);
    let category = ''; let color = ''; let plan = '';
    if (bmi < 18.5) { category = 'Underweight'; color = '#7dd3fc'; plan = 'Muscle Gain + Personal Training — build strength with guided nutrition and a surplus plan.'; }
    else if (bmi < 25) { category = 'Healthy'; color = '#4ade80'; plan = 'Strength Training + Cardio — build lean muscle, improve conditioning and keep progressing.'; }
    else if (bmi < 30) { category = 'Overweight'; color = '#fbbf24'; plan = 'Fat Loss + Cardio — metabolic training, step targets and weekly coach check-ins.'; }
    else { category = 'Obese'; color = '#fb7185'; plan = 'Fat Loss + Personal Training — low-impact start, coach-led sessions and a sustainable nutrition plan.'; }
    if (bmiGoal === 'Muscle Gain' && bmi < 25) plan = 'Muscle Gain + Personal Training — hypertrophy split, load tracking and fueling adjusted every 2 weeks.';
    if (bmiGoal === 'Strength' && bmi >= 18.5) plan = 'Strength Training + Personal Training — progressive overload with technique coaching and recovery checks.';
    setBmiResult({ bmi: Math.round(bmi * 10) / 10, category, plan, color });
  };

  const selectedProgramData = useMemo(() => PROGRAMS.find(p => p.id === selectedProgram), [selectedProgram]);
  const dayClasses = CLASSES.filter((c) => c.day === day);

  return (
    <div data-safe-area-inset-root className="min-h-screen bg-[var(--bg)] text-white overflow-x-clip" style={{ boxSizing: 'border-box', paddingTop: 'env(safe-area-inset-top, 0px)' }}>
      {/* TOP NAV */}
      <header data-safe-area-sticky-top className="sticky z-40 bg-[#0a0a0a]/95 backdrop-blur border-b border-[#222]" style={{ top: 'env(safe-area-inset-top, 0px)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-[64px] flex items-center justify-between gap-3">
          <button onClick={() => scrollToId('home')} className="flex items-center gap-2 shrink-0 text-left">
            <img src={logoImg} alt="AQube Fitness" className="h-[52px] w-auto mix-blend-lighten" />
          </button>
          <nav className="hidden lg:flex items-center gap-5 text-[13px] font-semibold text-white/80">
            {MENU.map((l) => (
              <a key={l} href={`#${l.toLowerCase()}`} onClick={(e) => { e.preventDefault(); scrollToId(l.toLowerCase()); }} aria-current={active === l.toLowerCase() ? 'true' : undefined} className={`py-1.5 border-b-2 transition-colors hover:text-[var(--accent)] ${active === l.toLowerCase() ? 'text-[var(--accent)] border-[var(--accent)]' : 'border-transparent'}`}>{l}</a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <button onClick={() => scrollToId('trial')} className="hidden sm:inline-flex bg-[var(--accent)] text-black font-bold text-[13px] px-4 py-2.5 rounded-full hover:bg-white transition-colors">Book Free Trial</button>
            <button onClick={() => setMenuOpen(!menuOpen)} className="lg:hidden w-10 h-10 rounded-full border border-[#333] flex items-center justify-center" aria-label="Toggle menu" aria-expanded={menuOpen}>{menuOpen ? <X size={20} /> : <Menu size={20} />}</button>
          </div>
        </div>
        {menuOpen && (
          <div className="lg:hidden absolute inset-x-0 top-full border-y border-[#222] px-4 py-3 bg-[#0f0f0f] shadow-2xl">
            <div className="grid grid-cols-2 gap-2">
              {MENU.map((l) => (
                <button key={l} onClick={() => scrollToId(l.toLowerCase())} className={`text-left px-3 py-2.5 rounded-lg text-sm font-semibold ${active === l.toLowerCase() ? 'bg-[var(--accent)] text-black' : 'bg-[#181818]'}`}>{l}</button>
              ))}
            </div>
            <button onClick={() => scrollToId('trial')} className="mt-3 w-full bg-[var(--accent)] text-black font-bold py-3 rounded-full">Book Free Trial</button>
          </div>
        )}
      </header>

      <main className="pb-24 md:pb-0">
        {/* HERO */}
        <section id="home" className="relative overflow-hidden">
          <img src={settings.heroPhoto || heroImg} alt="Gym floor with strength equipment" className={`${settings.heroPhoto ? '' : 'gold-photo'} absolute inset-0 h-full w-full object-cover`} />
          <div className="absolute inset-0 bg-gradient-to-b from-black/75 via-black/55 to-[#0a0a0a]" />
          <div className="absolute inset-0 hero-grid opacity-70" />
          <div className="absolute -right-20 -top-10 w-[420px] h-[420px] rounded-full bg-[var(--accent)] opacity-[0.12] blur-[100px]" />
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-10 sm:pt-16 pb-10 sm:pb-14">
            <div className="flex items-center gap-2 mb-4 flex-wrap">
              <span className="bg-[var(--accent)] text-black text-[11px] font-black tracking-widest px-3 py-1.5 rounded-full">{settings.badge}</span>
              <span className="hidden sm:inline-flex items-center gap-1 text-xs font-semibold text-white/80">Opened 20 December 2026</span>
            </div>
            <h1 className="font-display font-bold leading-[0.92] text-[clamp(56px,13vw,118px)]">
              STRONGER<br /><span className="text-outline">EVERY</span> DAY<span className="lime-dot">.</span>
            </h1>
            <Dumbbell3D className="h-[190px] -mx-4 mt-2 sm:h-[260px] lg:absolute lg:z-10 lg:mx-0 lg:mt-0 lg:right-0 lg:top-4 lg:w-[45%] xl:w-[54%] lg:h-[500px]" />
            <p className="mt-5 max-w-xl lg:max-w-[42%] text-[15px] sm:text-lg text-white/80 leading-relaxed">{settings.intro}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <button onClick={() => scrollToId('trial')} className="bg-[var(--accent)] text-black font-bold px-6 py-3.5 rounded-full inline-flex items-center gap-2 hover:bg-white transition-colors">Book Free Trial <ArrowRight size={18} /></button>
              <button onClick={() => scrollToId('programs')} className="border border-white/40 bg-black/30 font-bold px-6 py-3.5 rounded-full hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors">Explore Programs</button>
            </div>
            <div className="mt-6">{social}</div>

            <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 border border-white/20 rounded-2xl overflow-hidden bg-[#111]/80 backdrop-blur">
              {[['4,000', 'Sq. ft. of training space'], ['3', 'Free PT trial sessions'], ['Jerai + Reebok', 'Commercial equipment'], ['Steam + Ice', 'Recovery zone']].map(([n, l]) => (
                <div key={l} className="p-4 sm:p-5 border-b lg:border-b-0 border-r last:border-r-0 border-[#222]">
                  <div className="font-display text-[28px] sm:text-3xl font-bold text-[var(--accent)]">{n}</div>
                  <div className="text-[11px] sm:text-xs font-semibold tracking-wider text-white/70 uppercase mt-1">{l}</div>
                </div>
              ))}
            </div>

            <div className="mt-6 grid sm:grid-cols-3 gap-3">
              {[{ icon: <Target size={18} />, t: 'Plan built for your goal', d: 'Fat loss, muscle gain or strength.' }, { icon: <Users size={18} />, t: 'Certified trainers', d: 'Get help with your form, your plan and your progress.' }, { icon: <ShieldCheck size={18} />, t: 'Train, then recover', d: 'Steam and ice bath in the same gym.' }].map((c) => (
                <div key={c.t} className="tilt glow bg-[#151515]/90 border border-[#262626] rounded-2xl p-4 flex gap-3">
                  <span className="w-9 h-9 shrink-0 rounded-full bg-[var(--accent)]/15 text-[var(--accent)] flex items-center justify-center">{c.icon}</span>
                  <div><div className="font-bold text-sm">{c.t}</div><div className="text-[13px] text-white/65 mt-1 leading-relaxed">{c.d}</div></div>
                </div>
              ))}
            </div>
          </div>
          <div className="h-2 diagonal relative" />
        </section>

        <div className="strip" aria-hidden="true"><div className="font-display">{[0, 1].map((n) => ['Strength', 'Cardio', 'Zumba', 'Yoga', 'Personal training', 'Steam', 'Ice bath', '4,000 sq. ft.', 'Hadapsar, Pune'].map((t) => <span key={t + n}>{t}</span>))}</div></div>

        {/* FREE TRIAL */}
        <section id="trial" className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
          <div className="grid lg:grid-cols-[1fr_1.1fr] gap-6 lg:gap-10 items-start">
            <div>
              <div className="text-[11px] font-black tracking-[0.2em] text-[var(--accent)]">FREE TRIAL • 3 PT SESSIONS</div>
              <h2 className="font-display text-[clamp(36px,8vw,56px)] font-bold leading-[0.95] mt-3">TRY IT FREE.<br />FEEL THE DIFFERENCE.</h2>
              <p className="text-white/65 mt-4 leading-relaxed text-[15px]">Get 3 free personal training trial sessions and a tour of the gym.</p>
              <ul className="mt-6 space-y-3">
                {['A tour of the gym', '3 free personal training trial sessions', 'Help from certified trainers', 'Confirm on WhatsApp'].map((t) => (
                  <li key={t} className="flex gap-2.5 text-sm text-white/80"><span className="w-5 h-5 rounded-full bg-[var(--accent)] text-black flex items-center justify-center shrink-0 mt-0.5"><Check size={13} strokeWidth={3} /></span>{t}</li>
                ))}
              </ul>
              <div className="mt-6 bg-[#141414] border border-[#262626] rounded-2xl p-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[var(--accent)] text-black font-display font-bold flex items-center justify-center shrink-0">AQ</div>
                <div className="text-sm"><span className="font-bold">AQube Fitness, Hadapsar</span><div className="text-white/60 text-[13px]">{ADDRESS}</div></div>
              </div>
            </div>

            <div className="bg-[#141414] border border-[#262626] rounded-[22px] p-5 sm:p-6">
              {(selectedPlan || selectedTrainer) && (
                <div className="mb-4 bg-[var(--accent)]/10 border border-[var(--accent)]/30 rounded-xl px-3 py-2.5 text-[13px] font-semibold text-[var(--accent)]">
                  {selectedPlan ? `Selected plan: ${selectedPlan} • ` : ''}{selectedTrainer ? `Personal training with ${selectedTrainer}` : 'Complete the form to confirm.'}
                </div>
              )}
              {trialBooked ? (
                <div>
                  <div className="w-12 h-12 rounded-full bg-[var(--accent)] text-black flex items-center justify-center"><Check size={26} strokeWidth={3} /></div>
                  <h3 className="font-display text-3xl font-bold mt-4">Press send in WhatsApp.</h3>
                  <p className="text-white/65 text-sm mt-2 leading-relaxed">Thanks, {trialBooked.name}. {trialBooked.result === 'saved' ? 'The gym has your details too. ' : ''}Your message is ready in WhatsApp. Press send there and the gym will {trialBooked.question ? 'reply to your question' : 'confirm your slot'}.</p>
                  <div className="mt-5 bg-[#0f0f0f] border border-[#2a2a2a] rounded-2xl p-4 space-y-2.5 text-sm">
                    <div className="flex justify-between gap-3"><span className="text-white/55">Name</span><span className="font-semibold text-right [overflow-wrap:anywhere]">{trialBooked.name}</span></div>
                    <div className="flex justify-between gap-3"><span className="text-white/55">Mobile</span><span className="font-semibold">{trialBooked.mobile}</span></div>
                    {trialBooked.question ? <div><span className="text-white/55">Question</span><p className="font-semibold mt-1 [overflow-wrap:anywhere]">{trialBooked.question}</p></div> : <>
                      <div className="flex justify-between gap-3"><span className="text-white/55">Goal</span><span className="font-semibold">{trialBooked.goal}</span></div>
                      <div className="flex justify-between gap-3"><span className="text-white/55">Preferred time</span><span className="font-semibold text-right">{trialBooked.slot}</span></div>
                    </>}
                    {trialBooked.trainer && <div className="flex justify-between gap-3"><span className="text-white/55">Trainer</span><span className="font-semibold">{trialBooked.trainer}</span></div>}
                    {trialBooked.plan && <div className="flex justify-between gap-3"><span className="text-white/55">Plan interest</span><span className="font-semibold">{trialBooked.plan}</span></div>}
                    <div className="flex justify-between gap-3"><span className="text-white/55">Branch</span><span className="font-semibold text-right">AQube Fitness, Hadapsar</span></div>
                  </div>
                  <a href={trialLink(trialBooked)} target="_blank" rel="noopener" className="mt-5 w-full bg-[var(--accent)] text-black font-bold py-3.5 rounded-full flex items-center justify-center gap-2"><MessageCircle size={18} /> Open WhatsApp again</a>
                  <button onClick={() => { setTrialBooked(null); }} className="mt-3 w-full border border-white/25 font-bold py-3 rounded-full">Change details</button>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-1.5 p-1.5 mb-6 rounded-2xl bg-[#0a0a0a] border border-[#2d2d2d]">
                    {([[false, 'Book free trial'], [true, 'Ask a question']] as const).map(([v, t]) => <button key={t} type="button" aria-pressed={asking === v} onClick={() => { setAsking(v); setTrialError(''); }} className={`py-3 rounded-xl font-bold text-sm transition-colors ${asking === v ? 'bg-[var(--accent)] text-black' : 'text-white/75 hover:text-white'}`}>{t}</button>)}
                  </div>
                  <h3 className="font-display text-2xl font-bold">{asking ? 'ASK US ANYTHING' : 'BOOK YOUR FREE TRIAL'}</h3>
                  <p className="text-white/55 text-[13px] mt-1">Takes less than a minute.</p>
                  <div className="mt-5 space-y-3.5">
                    <div><label className="text-xs font-bold tracking-wide text-white/70" htmlFor="trial-name">NAME</label><input id="trial-name" value={trialName} onChange={(e) => setTrialName(e.target.value)} placeholder="Your full name" className="mt-1.5 w-full bg-[#0f0f0f] border border-[#2d2d2d] rounded-xl px-4 py-3 text-sm placeholder:text-white/30" /></div>
                    <div><label className="text-xs font-bold tracking-wide text-white/70" htmlFor="trial-mobile">MOBILE</label><input id="trial-mobile" value={trialMobile} onChange={(e) => setTrialMobile(e.target.value)} placeholder="10-digit mobile number" inputMode="tel" className="mt-1.5 w-full bg-[#0f0f0f] border border-[#2d2d2d] rounded-xl px-4 py-3 text-sm placeholder:text-white/30" /></div>
                    {asking ? <div><label className="text-xs font-bold tracking-wide text-white/70" htmlFor="trial-question">YOUR QUESTION</label><textarea id="trial-question" rows={4} maxLength={500} value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Fees, timings, classes or anything else" className="mt-1.5 w-full bg-[#0f0f0f] border border-[#2d2d2d] rounded-xl px-4 py-3 text-sm placeholder:text-white/50" /></div> : <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div><label className="text-xs font-bold tracking-wide text-white/70" htmlFor="trial-goal">GOAL</label><select id="trial-goal" value={trialGoal} onChange={(e) => setTrialGoal(e.target.value)} className="mt-1.5 w-full bg-[#0f0f0f] border border-[#2d2d2d] rounded-xl px-3 py-3 text-sm"><option>Fat Loss</option><option>Muscle Gain</option><option>General Fitness</option><option>Strength</option></select></div>
                      <div><label className="text-xs font-bold tracking-wide text-white/70" htmlFor="trial-slot">PREFERRED TIME SLOT</label><select id="trial-slot" value={trialSlot} onChange={(e) => setTrialSlot(e.target.value)} className="mt-1.5 w-full bg-[#0f0f0f] border border-[#2d2d2d] rounded-xl px-3 py-3 text-sm"><option>6:00 – 8:00 AM</option><option>8:00 – 10:00 AM</option><option>4:00 – 6:00 PM</option><option>6:00 – 8:00 PM</option><option>8:00 – 10:00 PM</option></select></div>
                    </div>}
                    {trialError && <p className="text-sm text-[#ff8a8a] bg-[#2a1111] border border-[#4a1f1f] rounded-xl px-3 py-2.5">{trialError}</p>}
                    <input value={botField} onChange={(e) => setBotField(e.target.value)} name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
                    <button onClick={submitTrial} disabled={sending} className="w-full bg-[var(--accent)] text-black font-bold py-3.5 rounded-full disabled:opacity-60">{sending ? 'Sending…' : asking ? 'Send Question' : 'Submit — Book Free Trial'}</button>
                    <p className="text-[11px] text-white/40 text-center">By submitting, you agree to be contacted about your {asking ? 'question' : 'trial'}.</p>
                  </div>
                </>
              )}
            </div>
          </div>
        </section>

        {/* PROGRAMS */}
        <section id="programs" className="bg-[#0f0f0f] border-y border-[#222] py-12 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div><div className="text-[11px] font-black tracking-[0.2em] text-[var(--accent)]">PROGRAMS</div><h2 className="font-display text-[clamp(36px,8vw,56px)] font-bold leading-[0.95] mt-3">TRAIN WITH<br />PURPOSE.</h2></div>
              <p className="max-w-sm text-white/60 text-sm leading-relaxed">Pick a goal. Your coach builds the plan, tracks the numbers and adjusts it as you progress.</p>
            </div>
            <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {PROGRAMS.map((p) => (
                <article key={p.id} className={`tilt glow bg-gradient-to-br ${p.gradient} border border-[#2a2a2a] rounded-3xl overflow-hidden flex flex-col`}>
                  <div className="relative h-[170px] overflow-hidden">
                    <img src={p.image} alt={p.imageAlt} className="gold-photo h-full w-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
                    <span className="absolute top-3 left-3 font-display text-lg font-bold bg-[var(--accent)] text-black px-2.5 py-1 rounded-lg">{p.icon}</span>
                    <span className="absolute top-3 right-3 text-[11px] font-bold bg-black/60 backdrop-blur px-2.5 py-1 rounded-full">{p.intensity}</span>
                    <h3 className="absolute bottom-3 left-4 right-4 font-display text-[24px] font-bold leading-tight">{p.title}</h3>
                  </div>
                  <div className="p-5 flex flex-col flex-1">
                    <p className="text-sm text-white/60 leading-relaxed flex-1">{p.desc}</p>
                    <div className="flex items-center gap-4 text-xs font-semibold text-white/60 mt-4"><span className="flex items-center gap-1"><Clock size={13} /> {p.duration}</span><span className="flex items-center gap-1"><Flame size={13} className="text-[var(--accent)]" /> {p.intensity} intensity</span></div>
                    <button onClick={() => setSelectedProgram(selectedProgram === p.id ? null : p.id)} className="mt-4 w-full bg-white text-black font-bold text-sm py-3 rounded-full hover:bg-[var(--accent)] transition-colors">{selectedProgram === p.id ? 'Hide Plan' : 'View Plan'}</button>
                    {selectedProgram === p.id && <p className="mt-4 text-sm leading-relaxed text-white/75 bg-black/30 border border-white/10 rounded-xl p-3">{p.detail}</p>}
                  </div>
                </article>
              ))}
            </div>
            {selectedProgramData && <p className="mt-4 text-sm text-white/60">Showing plan for <span className="text-white font-bold">{selectedProgramData.title}</span>. Tap View Plan on another card to compare.</p>}
          </div>
        </section>

        {/* BUILD YOUR FIRST WEEK */}
        <section id="planner" className="bg-[#0f0f0f] border-y border-[#222] py-12 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="text-[11px] font-black tracking-[0.2em] text-[var(--accent)]">WORKOUT PLANNER</div>
            <h2 className="font-display text-[clamp(36px,8vw,56px)] font-bold leading-[0.95] mt-3">BUILD YOUR FIRST WEEK.</h2>
            <p className="text-white/60 text-sm sm:text-base mt-4 max-w-2xl leading-relaxed">Pick your goal, experience and how many days you can train. We will build a starter week you can actually follow.</p>

            <div className="mt-8 bg-[#141414] border border-[#262626] rounded-[24px] p-5 sm:p-6">
              <div className="grid lg:grid-cols-3 gap-5">
                <div>
                  <p className="text-xs font-bold tracking-wide text-white/70">GOAL</p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {['Fat Loss', 'Muscle Gain', 'General Fitness'].map((g) => (
                      <button key={g} aria-pressed={plannerGoal === g} onClick={() => { setPlannerGoal(g); setPlannerPlan(null); }} className={`px-4 py-2.5 rounded-full text-sm font-bold transition-colors ${plannerGoal === g ? 'bg-[var(--accent)] text-black' : 'bg-[#1a1a1a] border border-[#2d2d2d] text-white/75'}`}>{g}</button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-xs font-bold tracking-wide text-white/70">EXPERIENCE</p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {['Beginner', 'Intermediate'].map((e) => (
                      <button key={e} aria-pressed={plannerExperience === e} onClick={() => { setPlannerExperience(e); setPlannerPlan(null); }} className={`px-4 py-2.5 rounded-full text-sm font-bold transition-colors ${plannerExperience === e ? 'bg-[var(--accent)] text-black' : 'bg-[#1a1a1a] border border-[#2d2d2d] text-white/75'}`}>{e}</button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-xs font-bold tracking-wide text-white/70">DAYS PER WEEK</p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {[3, 5].map((d) => (
                      <button key={d} aria-pressed={plannerDays === d} onClick={() => { setPlannerDays(d); setPlannerPlan(null); }} className={`px-4 py-2.5 rounded-full text-sm font-bold transition-colors ${plannerDays === d ? 'bg-[var(--accent)] text-black' : 'bg-[#1a1a1a] border border-[#2d2d2d] text-white/75'}`}>{d} days</button>
                    ))}
                  </div>
                </div>
              </div>
              <button onClick={() => setPlannerPlan(buildWeekPlan(plannerGoal, plannerExperience, plannerDays))} className="mt-6 w-full sm:w-auto bg-[var(--accent)] text-black font-bold px-6 py-3.5 rounded-full hover:bg-white transition-colors">Generate My Week Plan</button>
            </div>

            {plannerPlan && (
              <div className="mt-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="font-display text-2xl font-bold">YOUR {plannerDays}-DAY STARTER WEEK — {plannerGoal.toUpperCase()} • {plannerExperience.toUpperCase()}</h3>
                  <span className="text-xs font-bold bg-white/10 px-3 py-1.5 rounded-full">{plannerDays} training days</span>
                </div>
                <div className="mt-4 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {plannerPlan.map((d) => (
                    <article key={d.day} className="bg-[#141414] border border-[#262626] rounded-3xl p-5">
                      <div className="flex items-center justify-between gap-2"><span className="bg-[var(--accent)] text-black text-[11px] font-black px-2.5 py-1 rounded-full">{d.day.toUpperCase()}</span><span className="text-[11px] font-bold text-white/50">{d.focus}</span></div>
                      <h4 className="font-display text-xl font-bold mt-3">{d.title}</h4>
                      <ul className="mt-4 space-y-2.5">
                        {d.exercises.map((ex) => (
                          <li key={ex.name} className="flex items-center justify-between gap-3 text-sm bg-[#0f0f0f] border border-[#242424] rounded-xl px-3 py-2.5"><span className="text-white/85">{ex.name}</span><span className="font-bold text-[var(--accent)] shrink-0">{ex.sets}</span></li>
                        ))}
                      </ul>
                    </article>
                  ))}
                </div>
                <p className="mt-4 text-sm text-white/60 leading-relaxed">This is a sample starter plan. Your trainer will personalize it after your free trial.</p>
                <button onClick={() => scrollToId('trial')} className="mt-4 bg-white text-black font-bold px-6 py-3.5 rounded-full text-sm hover:bg-[var(--accent)] transition-colors">Book Free Trial to Get Full Plan</button>
              </div>
            )}
          </div>
        </section>

        {/* BMI */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
          <div className="grid lg:grid-cols-2 gap-6 items-stretch">
            <div className="bg-[var(--accent)] text-black rounded-[24px] p-6 sm:p-8 flex flex-col justify-between overflow-hidden relative">
              <div className="relative flex flex-col justify-between min-h-[280px]">
                <div><div className="text-[11px] font-black tracking-[0.2em]">CALCULATOR</div><h2 className="font-display text-[clamp(36px,8vw,54px)] font-bold leading-[0.95] mt-3">KNOW YOUR<br />STARTING POINT.</h2><p className="mt-4 text-black/70 font-medium text-[15px] leading-relaxed max-w-md">Enter your height and weight. Get your BMI, your category and the plan your coach would start you on.</p></div>
                <div className="mt-8 flex gap-6 text-sm font-bold"><span><span className="block text-2xl font-display">2 MIN</span>to calculate</span><span><span className="block text-2xl font-display">100%</span>free</span></div>
              </div>
            </div>
            <div className="bg-[#141414] border border-[#262626] rounded-[24px] p-5 sm:p-6">
              <div className="grid grid-cols-2 gap-3.5">
                <div><label className="text-xs font-bold text-white/70" htmlFor="bmi-h">HEIGHT (CM)</label><input id="bmi-h" inputMode="decimal" value={height} onChange={(e) => setHeight(e.target.value)} className="mt-1.5 w-full bg-[#0f0f0f] border border-[#2d2d2d] rounded-xl px-4 py-3" /></div>
                <div><label className="text-xs font-bold text-white/70" htmlFor="bmi-w">WEIGHT (KG)</label><input id="bmi-w" inputMode="decimal" value={weight} onChange={(e) => setWeight(e.target.value)} className="mt-1.5 w-full bg-[#0f0f0f] border border-[#2d2d2d] rounded-xl px-4 py-3" /></div>
              </div>
              <div className="mt-3.5"><label className="text-xs font-bold text-white/70" htmlFor="bmi-goal">GOAL</label><select id="bmi-goal" value={bmiGoal} onChange={(e) => setBmiGoal(e.target.value)} className="mt-1.5 w-full bg-[#0f0f0f] border border-[#2d2d2d] rounded-xl px-3 py-3 text-sm"><option>Fat Loss</option><option>Muscle Gain</option><option>General Fitness</option><option>Strength</option></select></div>
              <button onClick={calculateBmi} className="mt-4 w-full bg-white text-black font-bold py-3.5 rounded-full hover:bg-[var(--accent)] transition-colors">Calculate BMI</button>
              {bmiResult ? (
                <div className="mt-5 bg-[#0f0f0f] border border-[#2a2a2a] rounded-2xl p-4">
                  <div className="flex items-end justify-between gap-3"><div><div className="text-xs text-white/55 font-bold tracking-wide">YOUR BMI</div><div className="font-display text-5xl font-bold" style={{ color: bmiResult.color }}>{bmiResult.bmi}</div></div><span className="font-bold text-sm px-3 py-1.5 rounded-full bg-white/10" style={{ color: bmiResult.color }}>{bmiResult.category}</span></div>
                  <div className="mt-4 h-2.5 rounded-full bg-[#262626] overflow-hidden flex"><div className="bg-sky-300 w-[18%]" /><div className="bg-green-400 w-[22%]" /><div className="bg-amber-400 w-[25%]" /><div className="bg-rose-400 flex-1" /></div>
                  <div className="flex justify-between text-[10px] text-white/50 mt-1.5 font-semibold"><span>UNDER</span><span>HEALTHY</span><span>OVER</span><span>OBESE</span></div>
                  <p className="mt-4 text-sm leading-relaxed text-white/80"><span className="font-bold text-white">Recommended plan: </span>{bmiResult.plan}</p>
                  <button onClick={() => scrollToId('trial')} className="mt-4 text-sm font-bold text-[var(--accent)] inline-flex items-center gap-1">Start with a free trial <ArrowUpRight size={16} /></button>
                </div>
              ) : <p className="mt-4 text-sm text-white/50">Enter height 100–230 cm and weight 25–250 kg to see your result.</p>}
            </div>
          </div>
        </section>

        {/* TRAINERS */}
        <section id="trainers" className="bg-[#0f0f0f] border-y border-[#222] py-12 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="text-[11px] font-black tracking-[0.2em] text-[var(--accent)]">COACHES</div>
            <h2 className="font-display text-[clamp(36px,8vw,56px)] font-bold leading-[0.95] mt-3">COACHED. CORRECTED.<br />PUSHED.</h2>
            <div className="mt-8 grid lg:grid-cols-[300px_1fr] gap-4 items-stretch">
              <div className="relative overflow-hidden rounded-3xl border border-[#262626] min-h-[240px] lg:min-h-full">
                <img src={ptImg} alt="Coach guiding a personal training session" className="absolute inset-0 h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-5">
                  <span className="bg-[var(--accent)] text-black text-[10px] font-black px-2.5 py-1 rounded-full">1-ON-1 COACHING</span>
                  <p className="font-display text-xl font-bold mt-3 leading-tight">CERTIFIED<br />TRAINERS.</p>
                  <p className="text-[13px] text-white/70 mt-2 leading-relaxed">Form first. Then weight. Then progress.</p>
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                {TRAINERS.map((t) => (
                  <article key={t.id} className="tilt glow bg-[#151515] border border-[#262626] rounded-3xl overflow-hidden flex flex-col">
                    {t.photo && <img src={t.photo} alt={t.name} loading="lazy" className="h-[260px] w-full object-cover object-top" />}
                    {!t.photo && <div className="h-[92px] bg-gradient-to-br from-[#3a2c00] via-[#1a1a1a] to-[#0f0f0f] flex items-end justify-between p-4">
                      <span className="font-display text-[44px] leading-none font-bold text-white/90">{initials(t.name)}</span>
                      {t.tag && <span className="bg-[var(--accent)] text-black text-[10px] font-black px-2.5 py-1 rounded-full">{t.tag}</span>}
                    </div>}
                    <div className="p-5 flex flex-col flex-1">
                      <h3 className="font-display text-xl font-bold">{t.name}</h3>
                      <p className="text-sm text-[var(--accent)] font-semibold mt-1">{t.specialty}</p>
                      {t.about && <p className="text-sm text-white/65 leading-relaxed mt-2">{t.about}</p>}
                      
                      <button onClick={() => { setSelectedTrainer(t.name); scrollToId('trial'); }} className="mt-4 w-full border border-white/25 font-bold text-sm py-3 rounded-full hover:bg-[var(--accent)] hover:text-black hover:border-[var(--accent)] transition-colors">Book PT Session</button>
                      {selectedTrainer === t.name && <p className="mt-3 text-xs text-[var(--accent)] font-semibold text-center">Selected — complete the trial form to confirm.</p>}
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* MEMBERSHIP */}
        <section id="membership" className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
          <div className="text-center max-w-2xl mx-auto"><div className="text-[11px] font-black tracking-[0.2em] text-[var(--accent)]">MEMBERSHIP</div><h2 className="font-display text-[clamp(36px,8vw,56px)] font-bold leading-[0.95] mt-3">SIMPLE PRICING.<br />SERIOUS TRAINING.</h2><p className="text-white/60 text-sm sm:text-base mt-4">Regular prices as announced by the gym. Message us for current offers.</p></div>
          <div className="mt-8 grid md:grid-cols-3 gap-4">
            {PLANS.map((p) => (
              <article key={p.id} className={`tilt glow relative rounded-3xl p-5 border flex flex-col ${p.popular ? 'bg-[var(--accent)] text-black border-[var(--accent)]' : 'bg-[#141414] border-[#262626]'}`}>
                {p.popular && <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-black text-[var(--accent)] text-[10px] font-black tracking-widest px-3 py-1.5 rounded-full whitespace-nowrap">RECOMMENDED</span>}
                <h3 className="font-display text-lg font-bold tracking-wide">{p.name.toUpperCase()}</h3>
                <div className="mt-4 flex items-end gap-1"><span className="font-display text-[38px] leading-none font-bold">{p.price}</span><span className={`text-xs font-semibold ${p.popular ? 'text-black/60' : 'text-white/50'}`}>{p.per}</span></div>
                <ul className="mt-5 space-y-2.5 text-sm flex-1">{p.features.map((f) => (<li key={f} className="flex gap-2"><span className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${p.popular ? 'bg-black text-[var(--accent)]' : 'bg-[var(--accent)] text-black'}`}><Check size={12} strokeWidth={3} /></span><span className={p.popular ? 'text-black/80' : 'text-white/75'}>{f}</span></li>))}</ul>
                <button onClick={() => { setSelectedPlan(`${p.name} — ${p.price}`); scrollToId('trial'); }} className={`mt-6 w-full font-bold py-3 rounded-full text-sm ${p.popular ? 'bg-black text-white' : 'bg-white text-black hover:bg-[var(--accent)]'} transition-colors`}>Join Now</button>
                {selectedPlan.startsWith(`${p.name} —`) && <p className="mt-3 text-xs font-bold text-center">Selected — confirm in the trial form.</p>}
              </article>
            ))}
          </div>
        </section>

        {/* SCHEDULE */}
        <section id="schedule" className="bg-[#0f0f0f] border-y border-[#222] py-12 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="flex flex-wrap items-end justify-between gap-4"><div><div className="text-[11px] font-black tracking-[0.2em] text-[var(--accent)]">CLASS SCHEDULE</div><h2 className="font-display text-[clamp(36px,8vw,56px)] font-bold leading-[0.95] mt-3">THIS WEEK<br />AT THE GYM.</h2></div><p className="text-sm text-white/60 max-w-xs">Sample timetable. Message us for this week's confirmed batches.</p></div>
            <div className="mt-7 flex gap-2 overflow-x-auto no-scrollbar pb-1 -mx-4 px-4 sm:mx-0 sm:px-0">
              {DAYS.map((d) => (<button key={d} onClick={() => setDay(d)} className={`shrink-0 px-5 py-2.5 rounded-full text-sm font-bold ${day === d ? 'bg-[var(--accent)] text-black' : 'bg-[#1a1a1a] border border-[#2d2d2d] text-white/75'}`}>{d}</button>))}
            </div>
            <div className="mt-4 space-y-3">
              {dayClasses.length === 0 && <p className="text-sm text-white/60 py-4">No classes listed for this day. Message us to check.</p>}
              {dayClasses.map((c) => {
                return (
                  <div key={c.id} className="bg-[#151515] border border-[#262626] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5">
                    <div className="flex-1 min-w-0"><div className="flex flex-wrap items-center gap-2"><h3 className="font-display text-lg font-bold">{c.name}</h3><span className="text-[10px] font-bold bg-white/10 px-2 py-1 rounded-full">{c.level}</span></div><p className="text-sm text-white/60 mt-1">{c.trainer} • {c.time}</p></div>
                    <div className="flex items-center justify-between sm:justify-end gap-4"><a href={wa(`Hi AQube Fitness, I would like to join ${c.name} on ${day}, ${c.time}. Is a spot available?`)} target="_blank" rel="noopener" className="px-5 py-2.5 rounded-full text-sm font-bold bg-white text-black hover:bg-[var(--accent)] transition-colors">Ask for a spot</a></div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* REELS */}
        <section id="reels" className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
          <div className="text-[11px] font-black tracking-[0.2em] text-[var(--accent)]">INSTAGRAM</div>
          <h2 className="font-display text-[clamp(36px,8vw,56px)] font-bold leading-[0.95] mt-3">WATCH US<br />IN ACTION.</h2>
          <div className="mt-8 relative overflow-hidden rounded-3xl border border-[#262626]">
            <img src={battleRopesImg} alt="Training with battle ropes" className="h-[220px] sm:h-[300px] w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-6 flex flex-wrap items-end justify-between gap-3">
              <div><p className="font-display text-2xl sm:text-3xl font-bold leading-none">@AQUBEFITNESS_</p><p className="text-sm text-white/70 mt-2">New reels from the gym floor.</p></div>
              {settings.instagram && <a href={settings.instagram} target="_blank" rel="noopener" className="bg-[var(--accent)] text-black font-bold px-5 py-3 rounded-full text-sm">Follow on Instagram</a>}
            </div>
          </div>
          <div className="mt-4 grid md:grid-cols-3 gap-4">
            {REELS.map((v) => (
              <a key={v.id} href={v.url} target="_blank" rel="noopener" className="tilt glow bg-[#141414] border border-[#262626] rounded-3xl p-5 flex flex-col hover:border-[var(--accent)] transition-colors">
                <span className="text-xs font-semibold text-white/60">{v.date}</span>
                <h3 className="font-display text-xl font-bold mt-2">{v.title}</h3>
                <p className="text-sm text-white/65 leading-relaxed mt-2 flex-1">{v.text}</p>
                <span className="mt-4 text-sm font-bold text-[var(--accent)] inline-flex items-center gap-1">Watch reel <ArrowUpRight size={16} /></span>
              </a>
            ))}
          </div>
        </section>

        {/* DIET + GROCERY HELPER */}
        <section id="diet" className="bg-[#0f0f0f] border-y border-[#222] py-12 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="text-[11px] font-black tracking-[0.2em] text-[var(--accent)]">NUTRITION</div>
            <h2 className="font-display text-[clamp(36px,8vw,56px)] font-bold leading-[0.95] mt-3">DIET + GROCERY HELPER.</h2>
            <p className="text-white/60 text-sm sm:text-base mt-4 max-w-2xl leading-relaxed">Pick what you eat, what you can spend and your goal. Get a simple Indian sample day plus the grocery list to make it happen.</p>

            <div className="mt-8 bg-[#141414] border border-[#262626] rounded-[24px] p-5 sm:p-6">
              <div className="grid lg:grid-cols-3 gap-5">
                <div>
                  <p className="text-xs font-bold tracking-wide text-white/70">DIET TYPE</p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {['Veg', 'Non-Veg'].map((t) => (
                      <button key={t} aria-pressed={dietType === t} onClick={() => { setDietType(t); setDietPlan(null); }} className={`px-4 py-2.5 rounded-full text-sm font-bold transition-colors ${dietType === t ? 'bg-[var(--accent)] text-black' : 'bg-[#1a1a1a] border border-[#2d2d2d] text-white/75'}`}>{t}</button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-xs font-bold tracking-wide text-white/70">DAILY BUDGET</p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {[150, 250, 400].map((b) => (
                      <button key={b} aria-pressed={dietBudget === b} onClick={() => { setDietBudget(b); setDietPlan(null); }} className={`px-4 py-2.5 rounded-full text-sm font-bold transition-colors ${dietBudget === b ? 'bg-[var(--accent)] text-black' : 'bg-[#1a1a1a] border border-[#2d2d2d] text-white/75'}`}>₹{b}/day</button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-xs font-bold tracking-wide text-white/70">GOAL</p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {['Fat Loss', 'Muscle Gain'].map((g) => (
                      <button key={g} aria-pressed={dietGoal === g} onClick={() => { setDietGoal(g); setDietPlan(null); }} className={`px-4 py-2.5 rounded-full text-sm font-bold transition-colors ${dietGoal === g ? 'bg-[var(--accent)] text-black' : 'bg-[#1a1a1a] border border-[#2d2d2d] text-white/75'}`}>{g}</button>
                    ))}
                  </div>
                </div>
              </div>
              <button onClick={() => setDietPlan(DIET_PLANS[`${dietType}|${dietGoal}|${dietBudget}`] ?? null)} className="mt-6 w-full sm:w-auto bg-[var(--accent)] text-black font-bold px-6 py-3.5 rounded-full hover:bg-white transition-colors">Show My Sample Diet</button>
            </div>

            {dietPlan && (
              <div className="mt-6">
                <div className="flex flex-wrap items-center gap-3">
                  <h3 className="font-display text-2xl font-bold">SAMPLE DAY — {dietType.toUpperCase()} • {dietGoal.toUpperCase()} • ₹{dietBudget}/DAY</h3>
                  <span className="text-xs font-bold bg-[var(--accent)] text-black px-3 py-1.5 rounded-full">~{dietPlan.protein} protein • ~{dietPlan.calories}</span>
                </div>
                <div className="mt-4 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {dietPlan.meals.map((m) => (
                    <article key={m.label} className="bg-[#141414] border border-[#262626] rounded-3xl p-5">
                      <span className="text-[11px] font-black tracking-widest text-[var(--accent)]">{m.label.toUpperCase()}</span>
                      <h4 className="font-display text-lg font-bold leading-tight mt-2 [overflow-wrap:anywhere]">{m.items}</h4>
                      <p className="text-sm text-white/60 leading-relaxed mt-2">{m.detail}</p>
                    </article>
                  ))}
                </div>
                <div className="mt-4 bg-[#141414] border border-[#262626] rounded-3xl p-5 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3"><h4 className="font-display text-xl font-bold">GROCERY LIST</h4><span className="text-sm font-bold text-[var(--accent)]">Approx. weekly cost: {dietPlan.weeklyCost}</span></div>
                  <ul className="mt-4 grid sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                    {dietPlan.grocery.map((item) => (
                      <li key={item} className="flex gap-2.5 text-sm text-white/80 bg-[#0f0f0f] border border-[#242424] rounded-xl px-3 py-2.5"><span className="w-5 h-5 rounded-full bg-[var(--accent)] text-black flex items-center justify-center shrink-0"><Check size={12} strokeWidth={3} /></span><span className="[overflow-wrap:anywhere]">{item}</span></li>
                    ))}
                  </ul>
                  <p className="mt-4 text-sm text-white/60">Estimated protein + calories per day: <span className="text-white font-bold">{dietPlan.protein} protein • {dietPlan.calories}</span></p>
                </div>
                <p className="mt-4 text-sm text-white/60 leading-relaxed">Sample plan only. Ask your trainer for a plan that suits you.</p>
              </div>
            )}
          </div>
        </section>

        {/* BRANCHES — VERY IMPORTANT */}
        <section id="branches" className="bg-[#0f0f0f] border-y border-[#222] py-12 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="flex flex-wrap items-end justify-between gap-4"><div><div className="text-[11px] font-black tracking-[0.2em] text-[var(--accent)]">BRANCHES</div><h2 className="font-display text-[clamp(36px,8vw,56px)] font-bold leading-[0.95] mt-3">OUR BRANCHES.</h2></div><p className="text-sm text-white/60 max-w-sm leading-relaxed">Visit us in Tarawade Vasti, Hadapsar.</p></div>

            <div className="mt-8 grid lg:grid-cols-3 gap-4">
              {/* MAIN BRANCH */}
              <article className="tilt glow lg:col-span-1 bg-[var(--accent)] text-black rounded-[24px] overflow-hidden flex flex-col relative">
                <div className="relative h-[170px] overflow-hidden">
                  <img src={settings.branchPhoto || heroImg} alt="AQube Fitness gym floor" className={`${settings.branchPhoto ? '' : 'gold-photo'} h-full w-full object-cover`} />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/55 to-transparent" />
                  <span className="absolute top-3 left-3 bg-black text-[var(--accent)] text-[11px] font-black tracking-widest px-3 py-1.5 rounded-full flex items-center gap-1.5"><Trophy size={13} /> MAIN BRANCH</span>
                  <span className="absolute top-3 right-3 text-[11px] font-black tracking-widest bg-black/70 text-white px-2.5 py-1 rounded-full">FLAGSHIP</span>
                </div>
                <div className="p-5 sm:p-6 flex flex-col flex-1">
                  <h3 className="font-display text-[28px] leading-[0.95] font-bold">AQUBE FITNESS<br />— HADAPSAR</h3>
                  <p className="mt-3 text-sm font-medium text-black/70 leading-relaxed">4,000 sq. ft. on Palkhi Road, with strength, cardio, Zumba, Yoga, steam and ice bath.</p>
                  <div className="mt-5 space-y-3 text-sm font-semibold">
                    <p className="flex gap-2.5"><MapPin size={17} className="shrink-0 mt-0.5" /><span className="[overflow-wrap:anywhere]">{ADDRESS}</span></p>
                    <p className="flex gap-2.5"><Clock size={17} className="shrink-0 mt-0.5" /><span>{TIMINGS}</span></p>
                    <p className="flex gap-2.5"><Phone size={17} className="shrink-0 mt-0.5" /><span>{PHONE_LABEL}</span></p>
                    <p className="flex gap-2.5"><MessageCircle size={17} className="shrink-0 mt-0.5" /><span>WhatsApp available</span></p>
                  </div>
                  <div className="mt-6 grid grid-cols-2 gap-2.5">
                    <a href={`tel:+${PHONE}`} className="bg-black text-white text-center font-bold text-sm py-3 rounded-full">Call Branch</a>
                    <button onClick={() => setShowDirections(!showDirections)} className="bg-white text-black font-bold text-sm py-3 rounded-full">{showDirections ? 'Hide Directions' : 'Get Directions'}</button>
                  </div>
                  {showDirections && <div className="mt-3 bg-black/10 rounded-xl p-3 text-[13px] font-medium leading-relaxed">{ADDRESS} <a href={MAP} target="_blank" rel="noopener" className="underline font-bold">Open in Google Maps</a></div>}
                  <div className="mt-5 pt-4 border-t border-black/15 text-[12px] font-bold">★ This is our flagship / main branch</div>
                </div>
              </article>

              {/* FRANCHISE CARDS: edited in the admin panel */}
              {FRANCHISES.map((b) => b.open ? (
                <article key={b.id} className="tilt glow rounded-[24px] border-2 border-[var(--accent)] bg-[#141414] p-5 sm:p-6 flex flex-col">
                  {b.photo && <img src={b.photo} alt={`AQube Fitness ${b.name}`} loading="lazy" className="h-[150px] w-full object-cover rounded-2xl mb-5" />}
                  <span className="self-start bg-[var(--accent)] text-black text-[10px] font-black tracking-widest px-3 py-1.5 rounded-full">NOW OPEN</span>
                  <h3 className="font-display text-[28px] leading-[0.95] font-bold mt-5">AQUBE FITNESS<br />— {b.name.toUpperCase()}</h3>
                  {b.note && <p className="mt-3 text-sm text-white/70 leading-relaxed">{b.note}</p>}
                  <div className="mt-5 space-y-3 text-sm font-semibold flex-1">
                    <p className="flex gap-2.5"><MapPin size={17} className="shrink-0 mt-0.5 text-[var(--accent)]" /><span className="[overflow-wrap:anywhere]">{b.address}</span></p>
                    <p className="flex gap-2.5"><Clock size={17} className="shrink-0 mt-0.5 text-[var(--accent)]" /><span>{b.timings || TIMINGS}</span></p>
                    <p className="flex gap-2.5"><Phone size={17} className="shrink-0 mt-0.5 text-[var(--accent)]" /><span>+{b.phone}</span></p>
                  </div>
                  <div className="mt-6 grid grid-cols-2 gap-2.5">
                    <a href={`tel:+${b.phone}`} className="bg-[var(--accent)] text-black text-center font-bold text-sm py-3 rounded-full">Call Branch</a>
                    <a href={`https://wa.me/${b.phone}`} target="_blank" rel="noopener" className="bg-white text-black text-center font-bold text-sm py-3 rounded-full">WhatsApp</a>
                  </div>
                  <a href={mapLink(b.address)} target="_blank" rel="noopener" className="mt-2.5 border border-white/25 text-center font-bold text-sm py-3 rounded-full">Get Directions</a>
                </article>
              ) : (
              <article key={b.id} className="tilt glow rounded-[24px] border-2 border-dashed border-[#3a3a3a] bg-[#121212] p-5 sm:p-6 flex flex-col">
                <span className="self-start bg-white/10 text-white/80 text-[10px] font-black tracking-widest px-3 py-1.5 rounded-full">COMING SOON</span>
                <h3 className="font-display text-[26px] font-bold leading-tight mt-5">{b.name ? b.name.toUpperCase() : 'NEW BRANCH'}<br />— COMING SOON</h3>
                <p className="text-sm text-white/60 leading-relaxed mt-3 flex-1">Future branches will appear here. Same training quality, new location.</p>
                <p className="text-xs text-white/45 mt-3">{b.note}</p>
                <button onClick={() => askFranchise(b.name)} className="mt-5 w-full border border-white/25 font-bold py-3.5 rounded-full hover:bg-[var(--accent)] hover:text-black hover:border-[var(--accent)] transition-colors">Ask About This Franchise</button>
              </article>
              ))}
            </div>
            <p className="mt-5 text-center text-sm text-white/60 flex items-center justify-center gap-2 flex-wrap"><Sparkles size={15} className="text-[var(--accent)]" /> More branches launching soon — this page is built to grow with us.</p>
          </div>
        </section>

        {/* FRANCHISE */}
        <section id="franchise" className="relative overflow-hidden py-12 sm:py-20">
          <div className="absolute inset-0 hero-grid opacity-60" />
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 grid lg:grid-cols-2 gap-6 lg:gap-14 items-center">
            <div>
              <h2 className="font-display text-[clamp(44px,9vw,84px)] font-bold leading-[0.95]">OWN AN<br /><span className="text-[var(--accent)]">AQUBE.</span></h2>
              <p className="mt-5 max-w-lg text-white/75 sm:text-lg leading-relaxed">Bring AQube Fitness to your area. Tell us where, and our team will talk to you about the location, the space and the next steps.</p>
              <Cube />
            </div>
            <div className="bg-[#141414] border border-[#2d2d2d] rounded-3xl p-5 sm:p-8">
              <h3 className="font-display text-2xl sm:text-3xl font-bold">Ask about a franchise</h3>
              {franDone ? (
                <div className="mt-5" role="status">
                  <p className="text-white/80 leading-relaxed">Thank you, {fran.name.trim()}. Your message is ready in WhatsApp. Press send there so our team can reply.</p>
                  <a href={franchiseLink()} target="_blank" rel="noopener" className="mt-5 inline-flex items-center gap-2 bg-[var(--accent)] text-black font-bold px-6 py-3.5 rounded-full"><MessageCircle size={18} /> Open WhatsApp</a>
                </div>
              ) : (
                <form className="mt-6 space-y-4" onSubmit={submitFranchise} noValidate>
                  {([['name', 'Your name', 'name', 'text'], ['mobile', 'Mobile number', 'tel', 'tel'], ['area', 'Area or city for the gym', 'off', 'text']] as const).map(([k, label, auto, type]) => (
                    <div key={k}><label htmlFor={`fran-${k}`} className="text-sm font-semibold text-white/80">{label}</label><input id={`fran-${k}`} type={type} autoComplete={auto} value={fran[k]} onChange={(e) => setFran({ ...fran, [k]: e.target.value })} className="mt-1.5 w-full bg-[#0f0f0f] border border-[#3a3a3a] rounded-xl px-4 py-3.5" /></div>
                  ))}
                  {franError && <p role="alert" className="text-sm text-[#ff8a8a]">{franError}</p>}
                  <button disabled={sending} className="w-full bg-[var(--accent)] text-black font-bold py-4 rounded-full hover:bg-white transition-colors disabled:opacity-60">Send franchise enquiry</button>
                  <p className="text-sm text-white/60">Opens WhatsApp with your message ready to send.</p>
                </form>
              )}
            </div>
          </div>
        </section>

        {/* SEE GYM BEFORE YOU VISIT */}
        <section id="tour" className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
          <div className="text-[11px] font-black tracking-[0.2em] text-[var(--accent)]">VIRTUAL TOUR</div>
          <h2 className="font-display text-[clamp(36px,8vw,56px)] font-bold leading-[0.95] mt-3">SEE GYM BEFORE YOU VISIT.</h2>
          <p className="text-white/60 text-sm sm:text-base mt-4 max-w-2xl leading-relaxed">Click any zone to explore. These are preview images; photos of the real gym are coming soon.</p>

          <div className="mt-8 relative overflow-hidden rounded-[24px] border border-[#262626]">
            <img src={displayZone.image} alt={displayZone.alt} className="gold-photo h-[260px] sm:h-[420px] w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-6">
              <span className="bg-[var(--accent)] text-black text-[11px] font-black px-3 py-1.5 rounded-full">{displayZone.label.toUpperCase()}</span>
              <h3 className="font-display text-[28px] sm:text-4xl font-bold mt-3 leading-none">{displayZone.title}</h3>
              <p className="text-sm sm:text-[15px] text-white/75 leading-relaxed mt-2 max-w-2xl">{displayZone.desc}</p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {TOUR_ZONES.map((z) => (
              <button key={z.id} aria-pressed={activeZoneId === z.id} onClick={() => setActiveZoneId(z.id)} className={`px-4 py-2.5 rounded-full text-sm font-bold transition-colors ${activeZoneId === z.id ? 'bg-[var(--accent)] text-black' : 'bg-[#1a1a1a] border border-[#2d2d2d] text-white/75 hover:border-[var(--accent)]'}`}>{z.label}</button>
            ))}
          </div>

          <div className="mt-4 grid sm:grid-cols-2 gap-4">
            <div className="bg-[#141414] border border-[#262626] rounded-3xl p-5">
              <h4 className="font-display text-lg font-bold">IN THIS ZONE</h4>
              <ul className="mt-3 space-y-2.5">{displayZone.equipment.map((e) => (<li key={e} className="flex gap-2.5 text-sm text-white/75"><span className="w-5 h-5 rounded-full bg-[var(--accent)] text-black flex items-center justify-center shrink-0 mt-0.5"><Check size={12} strokeWidth={3} /></span>{e}</li>))}</ul>
            </div>
            <div className="bg-[#141414] border border-[#262626] rounded-3xl p-5">
              <h4 className="font-display text-lg font-bold">CLASSES THAT HAPPEN HERE</h4>
              <ul className="mt-3 space-y-2.5">{displayZone.classes.map((c) => (<li key={c} className="flex gap-2.5 text-sm text-white/75"><span className="w-5 h-5 rounded-full bg-white/10 text-[var(--accent)] flex items-center justify-center shrink-0 mt-0.5"><ArrowRight size={12} /></span>{c}</li>))}</ul>
              <button onClick={() => scrollToId('trial')} className="mt-5 w-full bg-white text-black font-bold py-3 rounded-full text-sm hover:bg-[var(--accent)] transition-colors">Book a Free Trial to See It in Person</button>
            </div>
          </div>
        </section>

        {/* FACILITIES */}
        <section className="bg-[#0f0f0f] border-y border-[#222] py-12 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="text-[11px] font-black tracking-[0.2em] text-[var(--accent)]">FACILITIES</div>
            <h2 className="font-display text-[clamp(36px,8vw,56px)] font-bold leading-[0.95] mt-3">TRAIN HARD.<br />RECOVER BETTER.</h2>
            <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {FACILITIES.map((f) => (
                <article key={f.title} className="tilt glow bg-[#151515] border border-[#262626] rounded-3xl p-5">
                  <span className="w-11 h-11 rounded-full bg-[var(--accent)] text-black flex items-center justify-center">{f.icon}</span>
                  <h3 className="font-display text-xl font-bold mt-5">{f.title}</h3>
                  <p className="text-sm leading-relaxed text-white/70 mt-2">{f.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
          <div className="grid lg:grid-cols-[1fr_1.4fr] gap-8">
            <div><div className="text-[11px] font-black tracking-[0.2em] text-[var(--accent)]">FAQ</div><h2 className="font-display text-[clamp(36px,8vw,54px)] font-bold leading-[0.95] mt-3">QUESTIONS?<br />ANSWERED.</h2><p className="text-white/60 text-sm leading-relaxed mt-4">Still unsure? Message us on WhatsApp and we will reply quickly.</p><a href={wa('Hi AQube Fitness, I would like to know more about the gym.')} target="_blank" rel="noopener" className="mt-5 inline-flex items-center gap-2 bg-[#1a1a1a] border border-[#2d2d2d] px-5 py-3 rounded-full text-sm font-bold">Chat on WhatsApp <MessageCircle size={16} className="text-[var(--accent)]" /></a></div>
            <div className="space-y-3">
              {FAQS.map((f, i) => (
                <div key={f.id} className="bg-[#141414] border border-[#262626] rounded-2xl overflow-hidden">
                  <button onClick={() => setOpenFaq(openFaq === i ? null : i)} className="w-full flex items-center justify-between gap-4 text-left px-5 py-4 font-bold text-[15px] sm:text-base">{f.q}<ChevronDown size={19} className={`shrink-0 transition-transform ${openFaq === i ? 'rotate-180 text-[var(--accent)]' : ''}`} /></button>
                  {openFaq === i && <p className="px-5 pb-5 text-sm leading-relaxed text-white/65">{f.a.replaceAll('{address}', ADDRESS)}</p>}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FOOTER / CONTACT */}
        <footer id="contact" className="bg-[#0a0a0a] border-t border-[#222]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
            <div className="grid lg:grid-cols-[1.2fr_1fr_1fr] gap-8">
              <div>
                <img src={logoImg} alt="AQube Fitness" className="h-[110px] w-auto mix-blend-lighten" />
                <p className="text-white/60 text-sm leading-relaxed mt-4 max-w-sm">Tarawade Vasti's largest 4,000 sq. ft. luxury gym. Strength, cardio, Zumba and Yoga.</p>
                <button onClick={() => scrollToId('trial')} className="mt-5 bg-[var(--accent)] text-black font-bold px-5 py-3 rounded-full text-sm">Book Free Trial</button>
              </div>
              <div>
                <h3 className="font-display font-bold tracking-wide">CONTACT</h3>
                <ul className="mt-4 space-y-3 text-sm text-white/70">
                  <li className="flex gap-2.5"><MapPin size={16} className="text-[var(--accent)] shrink-0 mt-0.5" /><span className="[overflow-wrap:anywhere]">{ADDRESS}</span></li>
                  <li className="flex gap-2.5"><Clock size={16} className="text-[var(--accent)] shrink-0 mt-0.5" /><span>{TIMINGS}</span></li>
                  <li><a href={`tel:+${PHONE}`} target="_blank" rel="noopener" className="flex gap-2.5 hover:text-[var(--accent)]"><Phone size={16} className="text-[var(--accent)] shrink-0 mt-0.5" />{PHONE_LABEL}</a></li>
                  <li><a href={wa('Hi AQube Fitness, I would like to know more about the gym.')} target="_blank" rel="noopener" className="flex gap-2.5 hover:text-[var(--accent)]"><MessageCircle size={16} className="text-[var(--accent)] shrink-0 mt-0.5" />WhatsApp us</a></li>
                </ul>
              </div>
              <div>
                <h3 className="font-display font-bold tracking-wide">FIND US</h3>
                <div className="mt-4">{social}</div>
                <div className="mt-4 bg-[#141414] border border-[#262626] rounded-2xl p-5 min-h-[140px] flex flex-col justify-between">
                  <div><div className="flex items-center gap-2 font-bold text-sm"><MapPin size={16} className="text-[var(--accent)]" /> Main Branch</div><p className="text-sm text-white/60 mt-2">{ADDRESS}</p></div>
                  <a href={MAP} target="_blank" rel="noopener" className="text-sm font-bold text-[var(--accent)] mt-4 inline-flex items-center gap-1">Open in Google Maps <ArrowUpRight size={16} /></a>
                </div>
              </div>
            </div>
            <div className="mt-10 pt-6 border-t border-[#222] flex flex-col sm:flex-row justify-between gap-3 text-xs text-white/45">
              <span>© {new Date().getFullYear()} AQube Fitness. All rights reserved.</span>
              <span>Hadapsar, Pune{!hasServer && <> • <a href="admin/" className="underline font-bold text-[var(--accent)]">Admin panel demo</a></>}</span>
            </div>
          </div>
        </footer>
      </main>

      {/* MOBILE BOTTOM BAR */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#0f0f0f]/98 backdrop-blur border-t border-[#2a2a2a] px-3 py-2.5 pb-[max(0.65rem,env(safe-area-inset-bottom))]">
        <div className="grid grid-cols-3 gap-2">
          <a href={`tel:+${PHONE}`} className="flex flex-col items-center gap-0.5 py-1.5 rounded-xl bg-[#1a1a1a] font-bold text-[12px]"><Phone size={18} /> Call</a>
          <a href={wa('Hi AQube Fitness, I would like to know more about the gym.')} target="_blank" rel="noopener" className="flex flex-col items-center gap-0.5 py-1.5 rounded-xl bg-[#1a1a1a] font-bold text-[12px]"><MessageCircle size={18} className="text-[var(--accent)]" /> WhatsApp</a>
          <button onClick={() => scrollToId('trial')} className="flex flex-col items-center gap-0.5 py-1.5 rounded-xl bg-[var(--accent)] text-black font-bold text-[12px]"><CalendarDays size={18} /> Book Free Trial</button>
        </div>
      </div>

      {/* DESKTOP WHATSAPP BUTTON: the trial button is always in the header */}
      <a href={wa('Hi AQube Fitness, I would like to know more about the gym.')} target="_blank" rel="noopener" aria-label="Chat with us on WhatsApp" className="hidden md:inline-flex fixed bottom-6 right-6 z-30 w-14 h-14 items-center justify-center rounded-full bg-[#25d366] text-black shadow-[0_10px_30px_rgba(0,0,0,0.45)] hover:bg-white transition-colors"><FaWhatsapp size={30} /></a>
    </div>
  );
}
