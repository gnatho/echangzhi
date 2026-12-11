/* Character atlas crops and lesson vocabulary for the JOBS games. */
const JOB_DEFINITIONS = [
  { id: 'firefighter', label: 'firefighter' },
  { id: 'doctor', label: 'doctor' },
  { id: 'police-officer', label: 'police officer' },
  { id: 'teacher', label: 'teacher' },
  { id: 'gardener', label: 'gardener' },
  { id: 'vet', label: 'vet' }
];

const CHARACTERS = JOB_DEFINITIONS.flatMap((job) =>
  ['male', 'female'].flatMap((gender) => [1, 2].map((variation) => ({
    id: `${job.id}-${gender}-${variation}`,
    image: `../../assets/jobs/${job.id}-${gender}-${variation}.png`,
    job: job.id,
    jobLabel: job.label,
    gender,
    variation
  })))
);
