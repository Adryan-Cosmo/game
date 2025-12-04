
import { Interpreter } from './src/engine/Interpreter';
import { levels } from './src/engine/levels';
import { GridSystem } from './src/engine/GridSystem';
import { CommandManager } from './src/engine/CommandManager';

const level13 = levels.find(l => l.id === 'level-13');
if (!level13) {
    console.error('Level 13 not found');
    process.exit(1);
}

const grid = GridSystem.createGrid(level13);
const robot = { x: 1, y: 1, facing: 'E', inventory: [] };
const allowedCommands = CommandManager.getAvailableCommands('level-13');

console.log('Allowed Commands:', allowedCommands);

// Proposed solution using functions and check/collect logic
const code = `
def check_collect():
  if robo.tem_item():
    robo.coletar()

# Row 1
robo.mover(2)
check_collect()

# Move to Row 2 (Right side)
robo.virar_direita()
robo.mover(1)
check_collect()

# Move across Row 2
robo.virar_direita()
robo.mover(2)
check_collect()

# Move to Row 3 (Left side)
robo.virar_esquerda()
robo.mover(1)
check_collect()

# Move across Row 3 to End
robo.virar_esquerda()
robo.mover(2)
`;

console.log('--- Running Code ---');
console.log(code);
console.log('--------------------');

const result = Interpreter.execute(code, grid, robot, allowedCommands);

if (result.success) {
    console.log(`Execution successful. Total frames: ${result.frames.length}`);
    const lastFrame = result.frames[result.frames.length - 1];
    console.log(`Final Position: (${lastFrame.robot.x}, ${lastFrame.robot.y})`);
    console.log(`Inventory Size: ${lastFrame.robot.inventory.length}`);

    // Check objectives
    const allCollected = level13.items?.every(i => lastFrame.robot.inventory.some(inv => inv.id === i.item.id));
    const reachedEnd = lastFrame.grid[lastFrame.robot.y][lastFrame.robot.x].type === 'end';

    console.log(`All Collected: ${allCollected}`);
    console.log(`Reached End: ${reachedEnd}`);
} else {
    console.error('Execution failed:', result.error);
}
