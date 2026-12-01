LUMÉRA

{{ $greeting }}

{{ $heading }}
{{ $intro }}

{{ $timeLabel }} {{ $time }}

@if ($products)
{{ $productsLabel }}
@foreach ($products as $product)
{{ $loop->iteration }}. {!! $product !!}
@endforeach

@endif
{{ $button }}
{{ $routineUrl }}

{{ $manage }}
{{ $settingsUrl }}
