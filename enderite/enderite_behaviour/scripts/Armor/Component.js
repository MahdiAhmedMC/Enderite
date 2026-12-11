import { system } from "@minecraft/server";
import { startArmorToughness } from "./Armor_Toughness.js";
import { startKnockbackResistance } from "./Knockback_Resistance.js";
import { startArmorLore } from "./Lore.js";

const COMPONENT = "enderite:better_armor";

system.beforeEvents.startup.subscribe(event => {
    event.itemComponentRegistry.registerCustomComponent(COMPONENT, {});
});

startArmorToughness(COMPONENT);
startKnockbackResistance(COMPONENT);
startArmorLore(COMPONENT);
