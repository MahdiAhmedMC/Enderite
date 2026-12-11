import { world } from "@minecraft/server";

function getArmorData(itemStack, COMPONENT) {
    return itemStack
        .getComponent(COMPONENT)
        ?.customComponentParameters
        ?.params
        ?.armor_data;
}

function getToughnessLore(value) {
    return JSON.stringify({
        rawtext: [
            { text: `§r§9+${value} ` },
            { translate: "attribute.name.generic.armorToughness" },
        ],
    });
}

function getKnockbackLore(value) {
    return JSON.stringify({
        rawtext: [
            { text: `§r§9+${value} Knockback Resistance` },
        ],
    });
}

export function startArmorLore(COMPONENT) {
    world.afterEvents.playerInventoryItemChange.subscribe(
        ({ player, itemStack, slot }) => {
            if (!player.isValid || !itemStack) return;

            const armorData = getArmorData(itemStack, COMPONENT);
            if (!armorData) return;

            const lore = itemStack.getLore() ?? [];

            const toughness = armorData.toughness;
            const knockbackResistance = armorData.knockback_resistance;

            const newLore = [];

            if (toughness > 0) {
                newLore.push(getToughnessLore(toughness));
            }

            if (knockbackResistance > 0) {
                newLore.push(getKnockbackLore(knockbackResistance));
            }

            if (!newLore.length) return;
            if (newLore.every((line, i) => lore[i] === line)) return;

            const updatedLore = [
                ...newLore,
                ...lore.filter(line => !newLore.includes(line)),
            ];

            itemStack.setLore(updatedLore);

            player.getComponent("inventory")
                .container.setItem(slot, itemStack);
        }
    );
}