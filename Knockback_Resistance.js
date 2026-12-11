import { world, system } from "@minecraft/server";

const ARMOR_SLOTS = ["Head", "Chest", "Legs", "Feet"];

export function startKnockbackResistance(COMPONENT) {
    world.afterEvents.entityHurt.subscribe(event => {
        const { hurtEntity: player, damageSource } = event;

        if (
            !player?.isValid ||
            player.typeId !== "minecraft:player" ||
            !damageSource?.damagingEntity
        ) {
            return;
        }

        const equippable = player.getComponent("equippable");
        let knockbackResistance = 0;

        for (const slot of ARMOR_SLOTS) {
            const item = equippable?.getEquipment(slot);

            knockbackResistance +=
                item
                    ?.getComponent(COMPONENT)
                    ?.customComponentParameters
                    ?.params
                    ?.armor_data
                    ?.knockback_resistance ?? 0;
        }

        if (knockbackResistance <= 0) return;

        system.runTimeout(() => {
            if (!player.isValid) return;

            const velocity = player.getVelocity();
            const horizontalSpeed = Math.sqrt(
                velocity.x ** 2 + velocity.z ** 2
            );

            if (horizontalSpeed <= 0.01) return;

            const multiplier = Math.max(0, 1 - knockbackResistance / 10);

            player.applyImpulse({
                x: velocity.x * multiplier - velocity.x,
                y: 0,
                z: velocity.z * multiplier - velocity.z
            });
        }, 2);
    });
}