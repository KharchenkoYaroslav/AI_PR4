const R: number[][] = [
    [-1,  0, -1,  0, -1,  0, -1,  -1], 
    [ 0, -1,  0,  0, -1, -1, -1,  -1], 
    [-1,  0, -1, -1,  0, -1, -1,  -1], 
    [ 0,  0, -1, -1,  0,  0, -1,  -1], 
    [-1, -1,  0,  0, -1,  0,  0,  -1], 
    [ 0, -1, -1,  0,  0, -1,  0,  -1], 
    [-1, -1, -1, -1,  0,  0, -1, 100], 
    [-1, -1, -1, -1, -1, -1,  0, 100]  
];

const NUM_STATES = 8;
const START_STATE = 0;
const TARGET_STATE = 7;
const GAMMA = 0.8;
const EPSILON = 0.10; 

let Q: number[][] = [];

function resetQ(): void {
    Q = Array.from({ length: NUM_STATES }, () => Array(NUM_STATES).fill(0));
}

function getAvailableActions(state: number): number[] {
    const actions: number[] = [];
    for (let i = 0; i < NUM_STATES; i++) {
        if (R[state]![i] !== -1) actions.push(i);
    }
    return actions;
}

type StrategyType = 'random' | 'classic' | 'hybrid';

function getNextAction(state: number, strategy: StrategyType): number {
    const availableActions = getAvailableActions(state);

    // Правило 1: Для класичного та гібридного режимів - якщо бачимо вихід (R=100), йдемо туди
    if (strategy === 'classic' || strategy === 'hybrid') {
        for (const action of availableActions) {
            if (R[state]![action] === 100) return action;
        }
    }

    // Правило 2: Повністю випадковий прохід
    if (strategy === 'random') {
        return availableActions[Math.floor(Math.random() * availableActions.length)]!;
    }

    // Правило 3: Гібридний прохід (з ймовірністю EPSILON робимо випадковий крок)
    if (strategy === 'hybrid') {
        if (Math.random() < EPSILON) {
            return availableActions[Math.floor(Math.random() * availableActions.length)]!;
        }
    }

    // Правило 4: Вибір за пам'яттю (для 'classic' та 90% випадків 'hybrid')
    let maxQ = -1;
    let bestActions: number[] = [];

    for (const action of availableActions) {
        if (Q[state]![action]! > maxQ) {
            maxQ = Q[state]![action]!;
            bestActions = [action];
        } else if (Q[state]![action] === maxQ) {
            bestActions.push(action); 
        }
    }

    // Якщо maxQ === 0 (шлях ще невідомий) або є кілька однакових - обираємо випадково з кращих
    return bestActions[Math.floor(Math.random() * bestActions.length)]!;
}

function getMaxQ(state: number): number {
    const availableActions = getAvailableActions(state);
    let max = 0;
    for (const action of availableActions) {
        if (Q[state]![action]! > max) {
            max = Q[state]![action]!;
        }
    }
    return max;
}

function trainAgent(episodes: number, strategy: StrategyType): number {
    let totalSteps = 0; 

    for (let i = 0; i < episodes; i++) {
        let currentState = START_STATE;

        while (currentState !== TARGET_STATE) {
            const nextState = getNextAction(currentState, strategy);
            
            const maxQNext = getMaxQ(nextState);
            Q[currentState]![nextState] = R[currentState]![nextState]! + GAMMA * maxQNext;

            currentState = nextState;
            totalSteps++; 
        }
        Q[TARGET_STATE]![TARGET_STATE] = R[TARGET_STATE]![TARGET_STATE]! + GAMMA * getMaxQ(TARGET_STATE);
    }
    
    return totalSteps; 
}

function printResults(strategyName: string, totalSteps: number) {
    console.log(`РЕЗУЛЬТАТИ ДЛЯ СТРАТЕГІЇ: ${strategyName.toUpperCase()}`);
    console.log(`ЗАГАЛЬНА КІЛЬКІСТЬ КРОКІВ: ${totalSteps}`);
    
    const roundedQ = Q.map(row => row.map(val => Math.round(val)));
    console.table(roundedQ);
}


let EPISODES = 5;

console.log(`\nТренування агента з ${EPISODES} епізодами...`);

resetQ();
let stepsRandom = trainAgent(EPISODES, 'random');
printResults('random', stepsRandom);

resetQ();
let stepsClassic = trainAgent(EPISODES, 'classic');
printResults('classic', stepsClassic);

resetQ();
let stepsHybrid = trainAgent(EPISODES, 'hybrid');
printResults('hybrid', stepsHybrid);

EPISODES = 50;

console.log(`\nТренування агента з ${EPISODES} епізодами...`);

resetQ();
stepsRandom = trainAgent(EPISODES, 'random');
printResults('random', stepsRandom);

resetQ();
stepsClassic = trainAgent(EPISODES, 'classic');
printResults('classic', stepsClassic);

resetQ();
stepsHybrid = trainAgent(EPISODES, 'hybrid');
printResults('hybrid', stepsHybrid);