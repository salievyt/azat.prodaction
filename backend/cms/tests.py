from django.test import TestCase, override_settings

from .models import BookingRequest


@override_settings(BOOKING_API_KEY="test-key", ALLOWED_HOSTS=["testserver"])
class BookingApiTests(TestCase):
    def post(self, body):
        return self.client.post("/api/bookings/", body, content_type="application/json", HTTP_X_API_KEY="test-key")

    def test_non_object_json_is_rejected(self):
        for body in ("[]", "1", '"x"', "null", "{"):
            with self.subTest(body=body):
                self.assertEqual(self.post(body).status_code, 400)
        self.assertEqual(BookingRequest.objects.count(), 0)

    def test_valid_booking_is_saved(self):
        res = self.post({"name": "Test", "phone": "+996 555 123 456", "type": "Events", "message": "A long enough message"})
        self.assertEqual(res.status_code, 201)
        self.assertEqual(BookingRequest.objects.count(), 1)
