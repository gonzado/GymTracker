// ═══════════════════════════════════════════════════════════
// DATA: Ejercicios por grupo muscular y sesiones predefinidas
// ═══════════════════════════════════════════════════════════

const EXERCISE_DATABASE = {
    pecho: [
        { name: 'Press banca con barra', sets: '4×6-8', rest: 90, totalSets: 4 },
        { name: 'Press inclinado mancuernas', sets: '4×8-10', rest: 90, totalSets: 4 },
        { name: 'Press declinado', sets: '3×8-10', rest: 90, totalSets: 3 },
        { name: 'Aperturas mancuernas', sets: '3×10-12', rest: 60, totalSets: 3 },
        { name: 'Fondos paralelas', sets: '3×8-12', rest: 60, totalSets: 3 },
        { name: 'Press con mancuernas', sets: '4×8-10', rest: 90, totalSets: 4 },
        { name: 'Cruces en polea', sets: '3×12-15', rest: 60, totalSets: 3 },
        { name: 'Pullover', sets: '3×10-12', rest: 60, totalSets: 3 }
    ],
    espalda: [
        { name: 'Dominadas pronas', sets: '4×8-10', rest: 90, totalSets: 4 },
        { name: 'Dominadas lastradas / peso corporal', sets: '4×6-10', rest: 90, totalSets: 4 },
        { name: 'Peso muerto', sets: '3×5', rest: 90, totalSets: 3 },
        { name: 'Remo con barra', sets: '4×8-10', rest: 90, totalSets: 4 },
        { name: 'Remo mancuerna', sets: '4×10', rest: 90, totalSets: 4 },
        { name: 'Jalón al pecho', sets: '4×10-12', rest: 60, totalSets: 4 },
        { name: 'Remo en polea baja', sets: '3×10-12', rest: 60, totalSets: 3 },
        { name: 'Face pulls', sets: '3×12-15', rest: 60, totalSets: 3 },
        { name: 'Pájaros (deltoides posteriores)', sets: '4×12-15', rest: 60, totalSets: 4 }
    ],
    hombros: [
        { name: 'Press militar', sets: '4×8-10', rest: 90, totalSets: 4 },
        { name: 'Press Arnold', sets: '3×8-10', rest: 90, totalSets: 3 },
        { name: 'Elevaciones laterales', sets: '4×12-15', rest: 60, totalSets: 4 },
        { name: 'Elevaciones frontales', sets: '3×12-15', rest: 60, totalSets: 3 },
        { name: 'Pájaros posteriores', sets: '4×12-15', rest: 60, totalSets: 4 },
        { name: 'Press tras nuca', sets: '3×8-10', rest: 90, totalSets: 3 },
        { name: 'Remo al mentón', sets: '3×10-12', rest: 60, totalSets: 3 }
    ],
    piernas: [
        { name: 'Sentadilla', sets: '4×6-8', rest: 90, totalSets: 4 },
        { name: 'Sentadilla frontal', sets: '3×8', rest: 90, totalSets: 3 },
        { name: 'Peso muerto rumano', sets: '4×8-10', rest: 90, totalSets: 4 },
        { name: 'Zancadas', sets: '3×10 por pierna', rest: 60, totalSets: 3 },
        { name: 'Prensa', sets: '3×12', rest: 60, totalSets: 3 },
        { name: 'Extensión cuádriceps', sets: '3×12-15', rest: 60, totalSets: 3 },
        { name: 'Curl femoral', sets: '3×12-15', rest: 60, totalSets: 3 },
        { name: 'Elevación de gemelos', sets: '4×12-15', rest: 60, totalSets: 4 },
        { name: 'Hip thrust', sets: '3×10-12', rest: 90, totalSets: 3 },
        { name: 'Sentadilla búlgara', sets: '3×10 por pierna', rest: 60, totalSets: 3 }
    ],
    brazos: [
        { name: 'Curl bíceps barra', sets: '3×10-12', rest: 60, totalSets: 3 },
        { name: 'Curl martillo', sets: '3×12', rest: 60, totalSets: 3 },
        { name: 'Curl concentrado', sets: '3×10-12', rest: 60, totalSets: 3 },
        { name: 'Curl en polea', sets: '3×12-15', rest: 60, totalSets: 3 },
        { name: 'Press cerrado', sets: '3×10-12', rest: 60, totalSets: 3 },
        { name: 'Extensiones en polea', sets: '3×12-15', rest: 60, totalSets: 3 },
        { name: 'Fondos en banco', sets: '3×10-12', rest: 60, totalSets: 3 },
        { name: 'Extensión francesa', sets: '3×10-12', rest: 60, totalSets: 3 },
        { name: 'Curl predicador', sets: '3×10-12', rest: 60, totalSets: 3 }
    ],
    core: [
        { name: 'Plancha', sets: "3×1'", rest: 60, totalSets: 3 },
        { name: 'Ab-wheel', sets: '4×12', rest: 60, totalSets: 4 },
        { name: 'Hanging leg raises', sets: '3×12-15', rest: 60, totalSets: 3 },
        { name: 'Crunch con peso', sets: '3×15-20', rest: 60, totalSets: 3 },
        { name: 'Plancha lateral', sets: "3×45'' por lado", rest: 60, totalSets: 3 },
        { name: 'Mountain climbers', sets: '3×20', rest: 60, totalSets: 3 },
        { name: 'Russian twist', sets: '3×20', rest: 60, totalSets: 3 },
        { name: 'Dead bug', sets: '3×15', rest: 60, totalSets: 3 }
    ]
};

const PREDEFINED_SESSIONS = {
    upper: {
        name: 'UPPER (Torso)',
        exercises: [
            { name: 'Press banca con barra', sets: '4×6-8', rest: 90, totalSets: 4 },
            { name: 'Dominadas lastradas / peso corporal', sets: '4×6-10', rest: 90, totalSets: 4 },
            { name: 'Press militar', sets: '4×8-10', rest: 90, totalSets: 4 },
            { name: 'Remo con barra', sets: '4×8-10', rest: 90, totalSets: 4 },
            { name: 'Face pulls', sets: '3×12-15', rest: 60, totalSets: 3 },
            { name: 'Curl bíceps barra', sets: '3×10-12', rest: 60, totalSets: 3 }
        ]
    },
    lower: {
        name: 'LOWER (Pierna)',
        exercises: [
            { name: 'Sentadilla', sets: '4×6-8', rest: 90, totalSets: 4 },
            { name: 'Peso muerto rumano', sets: '4×8-10', rest: 90, totalSets: 4 },
            { name: 'Zancadas', sets: '3×10 por pierna', rest: 60, totalSets: 3 },
            { name: 'Prensa', sets: '3×12', rest: 60, totalSets: 3 },
            { name: 'Elevación de gemelos', sets: '4×12-15', rest: 60, totalSets: 4 },
            { name: 'Plancha', sets: "3×1'", rest: 60, totalSets: 3 }
        ]
    },
    push: {
        name: 'PUSH (Empuje)',
        exercises: [
            { name: 'Press inclinado mancuernas', sets: '4×8', rest: 90, totalSets: 4 },
            { name: 'Press militar', sets: '4×8', rest: 90, totalSets: 4 },
            { name: 'Fondos paralelas', sets: '3×8-12', rest: 60, totalSets: 3 },
            { name: 'Elevaciones laterales', sets: '4×12-15', rest: 60, totalSets: 4 },
            { name: 'Press cerrado', sets: '3×10-12', rest: 60, totalSets: 3 }
        ]
    },
    pull: {
        name: 'PULL (Tirón)',
        exercises: [
            { name: 'Peso muerto', sets: '3×5', rest: 90, totalSets: 3 },
            { name: 'Dominadas pronas', sets: '4×8-10', rest: 90, totalSets: 4 },
            { name: 'Remo mancuerna', sets: '4×10', rest: 90, totalSets: 4 },
            { name: 'Pájaros (deltoides posteriores)', sets: '4×12-15', rest: 60, totalSets: 4 },
            { name: 'Curl martillo', sets: '3×12', rest: 60, totalSets: 3 }
        ]
    },
    full: {
        name: 'FULL (Cuerpo completo)',
        exercises: [
            { name: 'Press banca', sets: '3×8', rest: 90, totalSets: 3 },
            { name: 'Dominadas', sets: '3×10', rest: 90, totalSets: 3 },
            { name: 'Sentadilla frontal', sets: '3×8', rest: 90, totalSets: 3 },
            { name: 'Face pulls', sets: '3×15', rest: 60, totalSets: 3 },
            { name: 'Ab-wheel', sets: '4×12', rest: 60, totalSets: 4 },
            { name: 'Hanging leg raises', sets: '3×12-15', rest: 60, totalSets: 3 }
        ]
    }
};
