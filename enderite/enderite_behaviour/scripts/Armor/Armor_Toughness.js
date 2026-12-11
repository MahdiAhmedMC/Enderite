import { world } from "@minecraft/server";

const ARMOR_SLOTS = ["Head", "Chest", "Legs", "Feet"];

function getArmorComponents(target, id) {
    const equippable = target?.getComponent("equippable");
    if (!equippable) return [];

    return ARMOR_SLOTS.map((slot) => {
        const item = equippable.getEquipment(slot);
        if (!item) return null;

        return {
            item,
            componentParams: item
                .getComponent(id)
                ?.customComponentParameters?.params ?? null,
        };
    }).filter((entry) => entry?.componentParams);
}

export function startArmorToughness(COMPONENT) {

    world.afterEvents.entityHurt.subscribe(
        ({ hurtEntity, damageSource, damage }) => {
            if (!hurtEntity.isValid) return;
            if (!hurtEntity.matches({ type: "minecraft:player" })) return;
            if (!damageSource?.cause) return;

            const armorData = getArmorComponents(
                hurtEntity,
                COMPONENT
            );

            if (!armorData.length) return;

            const totalToughness = armorData.reduce(
                (sum, { componentParams }) =>
                    sum + (componentParams.armor_data?.toughness ?? 0),
                0
            );

            if (totalToughness <= 0) return;

            const newDamage = calculateToughnessReduction(
                hurtEntity,
                damage,
                totalToughness
            );

            const extraReduction = damage - newDamage;
            if (extraReduction <= 0) return;

            const health = hurtEntity.getComponent("health");

            health.setCurrentValue(
                health.currentValue + extraReduction
            );
        }
    );

}

function applyArmorReduction(damage, armor, toughness) {
    const reduction = Math.min(
        20,
        Math.max(
            Math.min(armor, 30) / 5,
            Math.min(armor, 30) -
                (damage / (2 + Math.min(toughness, 20) / 4))
        )
    );

    return damage * (1 - reduction / 25);
}

function calculateToughnessReduction(
    hurtEntity,
    finalVanillaDamage,
    extraToughness
) {
    const equip = hurtEntity.getComponent("equippable");
    const armor = equip.totalArmor ?? 0;
    const toughness = equip.totalToughness ?? 0;

    let baseDamage = finalVanillaDamage;

    for (let i = 0; i < 15; i++) {
        const simulated = applyArmorReduction(
            baseDamage,
            armor,
            toughness
        );

        if (simulated <= 0) break;

        baseDamage *= finalVanillaDamage / simulated;
    }

    return Math.max(
        applyArmorReduction(
            baseDamage,
            armor,
            toughness + extraToughness
        ),
        0
    );
}