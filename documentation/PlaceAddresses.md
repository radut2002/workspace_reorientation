[TOC]

# Place address format

Here is a guide on validating and formatting _place_ addresses.

## Address related properties

Each _place_ document in the database has three properties related to its physical location:

* `address`: Address as displayed to the user.  
    Does not include the province nor the country.  
    Must include subpremise information if applicable, i.e. office or floor number.

* `formattedAddress`: Address used when communicating with _Google Maps API_.

* `location`: Precise place coordinates in _GeoJSON_ format.

## How to validate and format the address

_Place_ addresses are validated using _Google Geocoding API_ by issuing the following request:

```
GET
  https://maps.googleapis.com/maps/api/geocode/json
    ?address={address_to_validate}
    &key={api_key}
```

with:

* `address`: The address to validate. URI encoded (spaces must be replaced, you can use plus signs `+`)

* `key`: A valid _API_ key.

The response will contain the following interesting information:

* `results[].formatted_address`: The full formatted address.

* `results[].geometry.location`: The geographical coordinates.

Then:

* store the formatted address as-is in the `formattedAddress` property of the document.

* use the formatted addresse to generate a uniformized `address` for the document by:

    * removing the province code, e.g. "QC" or "(Québec)", but keeping the postal code;

    * removing the country name, e.g. "Canada", at the end;

    * lowercasing and contracting the "type of route" information:  
        "Rue" > "rue"  
        "Avenue" > "av."  
        "Boulevard" > "boul.";
    
    * expanding cardinal indicator (if any):  
        "N" > "Nord"  
        "S" > "Sud"  
        "O" > "Ouest"  
        "E" > "Est";

* store the geographical coordinates in the `location` property of the document.  
    Be careful that in _GeoJSON_, it's the **longitude** that comes first.

### An example

Let's say I am creating the _CIUSSS Nord de l'île_ institution _place_ document. I found that their headquarters address
(from their website) is "555, boulevard Gouin Ouest, Montréal (Québec), H3L 1K5", so I send the following request to the _Geocoding API_:

```
GET https://maps.googleapis.com/maps/api/geocode/json?address=555,+boulevard+Gouin+Ouest,+Montréal+(Québec),+H3L+1K5&key={api_key}
```

and in the response there is (extract):

```javascript
{
    // ...

    "formatted_address": "555 Boul Gouin O, Montréal, QC H3L 3W3, Canada",
    "geometry": {
        "location": {
            "lat": 45.5473608,
            "lng": -73.68752359999999
        },
        "location_type": "ROOFTOP",
    },
    "place_id": "ChIJHRjAB54YyUwRAa38Gh2EfPg"

    // ...
}
```

Which gives me the following value for the _place_ document (extract):

```javascript
{
  // ...

  // As-is
  formattedAddress: "555 Boul Gouin O, Montréal, QC H3L 3W3, Canada",

  // Cleaned up,
  // - "Boul" > "boul."
  // - "O" > "Ouest"
  // - Removes "QC" and "Canada"
  address: "555 boul. Gouin Ouest, Montréal, H3L 3W3",

  // Geographical coordinates in GeoJSON.
  // Don't forget to put longitude first, then latitude.
  location: {
    type: "Point",
    coordinates: [ -73.68752359999999, 45.5473608 ]
  }

  // ...
}
```
