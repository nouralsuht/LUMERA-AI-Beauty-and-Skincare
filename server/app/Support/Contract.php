<?php

namespace App\Support;

use Opis\JsonSchema\Validator;
use Symfony\Component\Yaml\Yaml;

/** The same OpenAPI 3.1 contracts power Laravel validation and the existing React client. */
class Contract
{
    private static ?array $schemas = null;

    private static function schemas(): array
    {
        return self::$schemas ??= Yaml::parseFile(resource_path('openapi.yaml'))['components']['schemas'];
    }

    public static function input(string $name, array $data): array
    {
        $schema = self::schemas()[$name];
        $data = self::defaults($schema, $data);
        self::check($name, $data);
        return $data;
    }

    private static function resolve(array $schema): array
    {
        return isset($schema['$ref']) ? self::schemas()[basename($schema['$ref'])] : $schema;
    }

    private static function properties(array $schema): array
    {
        $schema = self::resolve($schema);
        $props = $schema['properties'] ?? [];
        foreach ($schema['allOf'] ?? [] as $part) {
            $props = array_merge($props, self::properties($part));
        }
        return $props;
    }

    private static function defaults(array $schema, array $data): array
    {
        $properties = self::properties($schema);
        $data = array_intersect_key($data, $properties);
        foreach ($properties as $key => $prop) {
            if (!array_key_exists($key, $data) && array_key_exists('default', $prop)) $data[$key] = $prop['default'];
            if (!isset($data[$key]) || !is_array($data[$key])) continue;
            $resolved = self::resolve($prop);
            if (($resolved['type'] ?? null) === 'object' || isset($resolved['allOf'])) $data[$key] = self::defaults($resolved, $data[$key]);
            elseif (($resolved['type'] ?? null) === 'array' && isset($resolved['items'])) {
                $item = self::resolve($resolved['items']);
                if (($item['type'] ?? null) === 'object' || isset($item['allOf'])) {
                    $data[$key] = array_map(fn ($v) => is_array($v) ? self::defaults($item, $v) : $v, $data[$key]);
                }
            }
        }
        return $data;
    }

    public static function check(string $name, array $data): array
    {
        $schema = json_decode(json_encode(['$ref' => '#/components/schemas/'.$name, 'components' => ['schemas' => self::schemas()]]));
        $value = json_decode(json_encode((object) $data, JSON_THROW_ON_ERROR));
        if (!(new Validator)->validate($value, $schema)->isValid()) {
            throw new BeautyException(400, 'Some fields are missing or invalid. Please check your input.', 'VALIDATION_ERROR');
        }
        return $data;
    }
}
